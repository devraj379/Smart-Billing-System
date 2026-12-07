import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import {
    BarcodeFormat,
    ChecksumException,
    DecodeHintType,
    FormatException,
    NotFoundException
} from "@zxing/library";

import "../styles/BarcodeScannerModal.css";

const createBarcodeReader = () => {
    const hints = new Map();
    hints.set(DecodeHintType.TRY_HARDER, true);
    hints.set(
        DecodeHintType.POSSIBLE_FORMATS,
        [
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.CODE_93,
            BarcodeFormat.ITF,
            BarcodeFormat.CODABAR,
            BarcodeFormat.QR_CODE,
            BarcodeFormat.DATA_MATRIX
        ]
    );

    return new BrowserMultiFormatReader(hints, {
        delayBetweenScanAttempts: 150,
        delayBetweenScanSuccess: 500
    });
};

const stopMediaStream = (stream) => {
    if (!stream || typeof stream.getTracks !== "function") {
        return;
    }
    stream.getTracks().forEach((track) => {
        try {
            track.stop();
        } catch (_) {
            // Ignore track stop errors
        }
    });
};

const getCameraErrorMessage = (err) => {
    const name = err?.name || "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        return "Camera permission was denied. Please allow camera access in your browser site settings and try again, or scan a barcode image below.";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        return "No camera detected on this device. Connect a webcam or scan a barcode image below.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
        return "Camera is busy or blocked by another application. Close other apps using the camera and try again.";
    }
    if (name === "OverconstrainedError") {
        return "Selected camera settings are not supported on this device.";
    }
    return err?.message || "Unable to access camera.";
};

/**
 * Shared camera + image-upload barcode scanner modal for POS Billing and Add Product.
 */
const BarcodeScannerModal = ({
    isOpen,
    onClose,
    onDetected,
    title = "Scan Barcode",
    subtitle = "Select a camera and point it at the barcode"
}) => {
    const [cameras, setCameras] = useState([]);
    const [selectedCameraId, setSelectedCameraId] = useState("");
    const [scannerError, setScannerError] = useState("");
    const [scanningImage, setScanningImage] = useState(false);

    const videoRef = useRef(null);
    const controlsRef = useRef(null);
    const imageScanInputRef = useRef(null);
    const hasHandledScanRef = useRef(false);
    const onDetectedRef = useRef(onDetected);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onDetectedRef.current = onDetected;
        onCloseRef.current = onClose;
    }, [onDetected, onClose]);

    const stopActiveReader = () => {
        if (controlsRef.current) {
            try {
                const stopResult = controlsRef.current.stop();
                if (stopResult && typeof stopResult.catch === "function") {
                    stopResult.catch(() => {});
                }
            } catch (_) {
                // Ignore stop errors during teardown
            }
            controlsRef.current = null;
        }

        if (videoRef.current) {
            if (videoRef.current.srcObject) {
                stopMediaStream(videoRef.current.srcObject);
                videoRef.current.srcObject = null;
            }
            try {
                videoRef.current.pause();
            } catch (_) {
                // Ignore pause errors
            }
        }
    };

    const handleClose = () => {
        stopActiveReader();
        setScannerError("");
        onCloseRef.current?.();
    };

    // Detect cameras and request permission whenever the modal opens
    useEffect(() => {
        if (!isOpen) {
            stopActiveReader();
            setCameras([]);
            setScannerError("");
            hasHandledScanRef.current = false;
            return undefined;
        }

        let cancelled = false;

        const initializeCameras = async () => {
            setScannerError("");
            hasHandledScanRef.current = false;

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                if (!cancelled) {
                    setCameras([]);
                    setSelectedCameraId("");
                    setScannerError(
                        "Camera access requires http://localhost or an HTTPS connection. You can still upload a barcode image below."
                    );
                }
                return;
            }

            let probeStream = null;
            try {
                try {
                    probeStream = await navigator.mediaDevices.getUserMedia({
                        video: { facingMode: { ideal: "environment" } }
                    });
                } catch (constraintErr) {
                    if (constraintErr?.name === "OverconstrainedError") {
                        probeStream = await navigator.mediaDevices.getUserMedia({
                            video: true
                        });
                    } else {
                        throw constraintErr;
                    }
                }

                stopMediaStream(probeStream);
                probeStream = null;

                if (cancelled) {
                    return;
                }

                const devices =
                    await BrowserMultiFormatReader.listVideoInputDevices();
                const availableCameras =
                    devices && devices.length > 0
                        ? devices
                        : [{ deviceId: "", label: "Default Camera" }];

                if (cancelled) {
                    return;
                }

                setCameras(availableCameras);

                setSelectedCameraId((prevId) => {
                    if (availableCameras.some((cam) => cam.deviceId === prevId)) {
                        return prevId;
                    }
                    const preferredCamera =
                        availableCameras.find((cam) =>
                            /back|rear|environment/i.test(cam.label || "")
                        ) ||
                        availableCameras.find(
                            (cam) => cam.label && !/virtual/i.test(cam.label)
                        ) ||
                        availableCameras[0];
                    return preferredCamera.deviceId || "";
                });
            } catch (err) {
                stopMediaStream(probeStream);
                if (!cancelled) {
                    console.error("Camera Detection Error:", err);
                    setCameras([]);
                    setSelectedCameraId("");
                    setScannerError(getCameraErrorMessage(err));
                }
            }
        };

        initializeCameras();

        return () => {
            cancelled = true;
            stopActiveReader();
        };
    }, [isOpen]);

    // Start decoding when modal is open and cameras are enumerated
    useEffect(() => {
        if (!isOpen || cameras.length === 0) {
            return undefined;
        }

        let cancelled = false;

        const startSelectedCamera = async () => {
            try {
                if (!videoRef.current) {
                    return;
                }

                setScannerError("");
                hasHandledScanRef.current = false;
                stopActiveReader();

                const codeReader = createBarcodeReader();

                const handleScanResult = async (result, scanError, controls) => {
                    if (cancelled || hasHandledScanRef.current) {
                        return;
                    }

                    if (result) {
                        hasHandledScanRef.current = true;
                        const decodedText = result.getText();
                        console.log("Barcode detected:", decodedText);

                        try {
                            controls?.stop?.();
                        } catch (_) {
                            // Ignore immediate stop error
                        }
                        controlsRef.current = null;
                        stopActiveReader();
                        onCloseRef.current?.();
                        await onDetectedRef.current?.(decodedText);
                        return;
                    }

                    if (
                        scanError &&
                        !(scanError instanceof NotFoundException) &&
                        !(scanError instanceof ChecksumException) &&
                        !(scanError instanceof FormatException)
                    ) {
                        console.error("Scanner error:", scanError);
                    }
                };

                const preferredConstraints = selectedCameraId
                    ? {
                          video: {
                              deviceId: { exact: selectedCameraId },
                              width: { ideal: 1280 },
                              height: { ideal: 720 }
                          }
                      }
                    : {
                          video: {
                              facingMode: { ideal: "environment" },
                              width: { ideal: 1280 },
                              height: { ideal: 720 }
                          }
                      };

                let controls;
                try {
                    controls = await codeReader.decodeFromConstraints(
                        preferredConstraints,
                        videoRef.current,
                        handleScanResult
                    );
                } catch (constraintErr) {
                    if (
                        constraintErr?.name === "OverconstrainedError" ||
                        constraintErr?.name === "NotFoundError"
                    ) {
                        controls = await codeReader.decodeFromConstraints(
                            { video: true },
                            videoRef.current,
                            handleScanResult
                        );
                    } else {
                        throw constraintErr;
                    }
                }

                if (cancelled) {
                    try {
                        controls?.stop?.();
                    } catch (_) {
                        // Ignore stop error after cancel
                    }
                    return;
                }

                controlsRef.current = controls;
            } catch (err) {
                if (!cancelled) {
                    console.error("Camera Start Error:", err);
                    setScannerError(getCameraErrorMessage(err));
                }
            }
        };

        startSelectedCamera();

        return () => {
            cancelled = true;
            stopActiveReader();
        };
    }, [isOpen, selectedCameraId, cameras.length]);

    const handleBarcodeImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }

        let imageUrl = "";
        try {
            setScanningImage(true);
            setScannerError("");
            imageUrl = URL.createObjectURL(file);
            const codeReader = createBarcodeReader();
            const result = await codeReader.decodeFromImageUrl(imageUrl);
            const decodedText = result?.getText();

            if (!decodedText) {
                setScannerError("No readable barcode found in the selected image.");
                return;
            }

            stopActiveReader();
            onCloseRef.current?.();
            await onDetectedRef.current?.(decodedText);
        } catch (err) {
            console.error("Image Barcode Decode Error:", err);
            setScannerError(
                "Could not read a barcode from that image. Ensure the barcode is sharp and well-lit."
            );
        } finally {
            if (imageUrl) {
                URL.revokeObjectURL(imageUrl);
            }
            if (e.target) {
                e.target.value = "";
            }
            setScanningImage(false);
        }
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className="scanner-overlay">
            <div className="scanner-modal">
                <div className="scanner-header">
                    <div>
                        <h3>{title}</h3>
                        <p>{subtitle}</p>
                    </div>

                    <button
                        type="button"
                        className="scanner-close"
                        onClick={handleClose}
                    >
                        ✕
                    </button>
                </div>

                {scannerError && (
                    <div className="scanner-modal-error">{scannerError}</div>
                )}

                {cameras.length > 0 && (
                    <div className="scanner-camera-select">
                        <label>Camera</label>

                        <select
                            value={selectedCameraId}
                            onChange={(e) => {
                                setScannerError("");
                                setSelectedCameraId(e.target.value);
                            }}
                        >
                            {cameras.map((camera, index) => (
                                <option
                                    key={camera.deviceId || `camera-${index}`}
                                    value={camera.deviceId || ""}
                                >
                                    {camera.label || `Camera ${index + 1}`}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {cameras.length > 0 && (
                    <div className="video-scanner">
                        <video
                            ref={videoRef}
                            className="scanner-video"
                            muted
                            autoPlay
                            playsInline
                        />

                        <div className="scanner-frame">
                            <span />
                            <span />
                            <span />
                            <span />
                        </div>
                    </div>
                )}

                <p className="scanner-help">
                    {cameras.length > 0
                        ? "Point the camera at the barcode inside the green frame, or upload a barcode photo."
                        : "Upload a clear photo or screenshot of a barcode to scan it."}
                </p>

                <input
                    ref={imageScanInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleBarcodeImageUpload}
                />

                <div className="scanner-modal-actions">
                    <button
                        type="button"
                        className="scanner-image-button"
                        disabled={scanningImage}
                        onClick={() => imageScanInputRef.current?.click()}
                    >
                        {scanningImage
                            ? "Reading Image..."
                            : "🖼️ Scan Barcode Image"}
                    </button>

                    <button
                        type="button"
                        className="scanner-cancel-button"
                        onClick={handleClose}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BarcodeScannerModal;
