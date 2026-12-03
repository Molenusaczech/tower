"use client";


import { useState } from "react";
import {
    Scanner,
    useDevices,
    outline,
    boundingBox,
    centerText,
} from "@yudiel/react-qr-scanner";

export default function QrScanner(props: {
    handleScan: (value: string) => void
}
) {
    const [deviceId, setDeviceId] = useState<string | undefined>(undefined);
    const [pause, setPause] = useState(false);
    const devices = useDevices();

    return (
        <main
            style={{
                boxSizing: "border-box",
                width: "100%",
                maxWidth: 560,
                margin: "0 auto",
                padding: "clamp(12px, 4vw, 24px)",
            }}
        >
            <div
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginBottom: 12,
                }}
            >
                <select
                    aria-label="Select camera device"
                    value={deviceId ?? ""}
                    onChange={(e) => setDeviceId(e.target.value || undefined)}
                    style={{ flex: "1 1 180px", minWidth: 0, minHeight: 44 }}
                >
                    <option value="">Rear camera (default)</option>
                    {devices.map((device, index) => (
                        <option key={index} value={device.deviceId}>
                            {device.label || `Camera ${index + 1}`}
                        </option>
                    ))}
                </select>
            </div>
            <Scanner
                sound={false}
                formats={[
                    "qr_code",
                    "micro_qr_code",
                    "rm_qr_code",
                    "maxi_code",
                    "pdf417",
                    "aztec",
                    "data_matrix",
                    "matrix_codes",
                    "dx_film_edge",
                    "databar",
                    "databar_expanded",
                    "codabar",
                    "code_39",
                    "code_93",
                    "code_128",
                    "ean_8",
                    "ean_13",
                    "itf",
                    "linear_codes",
                    "upc_a",
                    "upc_e",
                ]}
                constraints={
                    deviceId
                        ? { deviceId: { exact: deviceId } }
                        : { facingMode: "environment" }
                }
                onScan={(detectedCodes) => {
                    console.log(detectedCodes)
                    setPause(true)
                    props.handleScan(detectedCodes[0].rawValue);
                    setPause(false)
                }}
                onError={(error) => {
                    console.log(`onError: ${error}'`);
                }}
                styles={{
                    container: {
                        width: "100%",
                        height: "clamp(280px, 65svh, 520px)",
                        maxHeight: "520px",
                    },
                }}
                components={{
                    torch: true,
                    zoom: true,
                    finder: true,
                    tracker: outline
                }}
                allowMultiple={true}
                scanDelay={2000}
            />
        </main>
    )
}
