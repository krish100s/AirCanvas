import { useCallback, useEffect, useRef, useState } from 'react';

function mapCameraError(error) {
  const name = error?.name || '';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return {
      code: 'permission-denied',
      title: 'Camera permission denied',
      message:
        'Allow camera access in your browser site settings, then click Start Camera again.',
    };
  }

  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      code: 'not-found',
      title: 'No camera detected',
      message:
        'Connect a webcam or enable your built-in camera, then try starting again.',
    };
  }

  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      code: 'in-use',
      title: 'Camera is busy',
      message:
        'Another app or browser tab is currently using your camera. Close it and retry.',
    };
  }

  if (name === 'OverconstrainedError') {
    return {
      code: 'overconstrained',
      title: 'Camera settings unsupported',
      message:
        'Your device camera could not satisfy the requested video constraints.',
    };
  }

  if (name === 'SecurityError') {
    return {
      code: 'security',
      title: 'Secure context required',
      message:
        'Camera access requires HTTPS or localhost. Open AirCanvas from a secure origin.',
    };
  }

  return {
    code: 'unknown',
    title: 'Unable to start camera',
    message:
      error?.message ||
      'An unexpected error occurred while accessing your camera.',
  };
}

/**
 * Manages local webcam streaming via navigator.mediaDevices.getUserMedia.
 * Requests permission strictly when startCamera() is invoked and ensures
 * all media tracks are released on stop or component unmount.
 */
export function useWebcam() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // 'idle' | 'requesting' | 'active' | 'error'
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    stopTracks();
    setError(null);
    setStatus('idle');
  }, [stopTracks]);

  const startCamera = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setError({
        code: 'unsupported',
        title: 'Camera unavailable',
        message:
          'This browser does not support webcam access (getUserMedia). Try a modern Chrome, Edge, Firefox, or Safari browser on localhost or HTTPS.',
      });
      setStatus('error');
      return;
    }

    stopTracks();
    setError(null);
    setStatus('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          stopTracks();
          setStatus('idle');
        };
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // Some browsers auto-play once metadata loads via autoPlay attribute.
        }
      }

      setStatus('active');
    } catch (err) {
      stopTracks();
      setError(mapCameraError(err));
      setStatus('error');
    }
  }, [stopTracks]);

  // Attach stream if the <video> element mounts after status flips to active.
  useEffect(() => {
    if (status === 'active' && videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch(() => {});
      }
    }
  }, [status]);

  // Guarantee camera tracks stop when leaving Studio.
  useEffect(() => stopTracks, [stopTracks]);

  return {
    videoRef,
    status,
    error,
    isActive: status === 'active',
    isRequesting: status === 'requesting',
    startCamera,
    stopCamera,
  };
}
