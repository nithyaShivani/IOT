
const ESP32_URL = "http://192.168.4.1";

export async function getESP32Data() {
  try {
    const response = await fetch(
      `${ESP32_URL}/api/sensor`
    );

    if (!response.ok) {
      throw new Error("ESP32 request failed");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.log("ESP32 Connection Error:", error);
    throw error;
  }
}
