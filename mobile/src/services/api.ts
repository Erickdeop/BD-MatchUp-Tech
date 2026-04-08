import axios from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";

const envBaseUrl = process.env.EXPO_PUBLIC_API_URL;

function resolveBaseUrl() {
  if (envBaseUrl) {
    return envBaseUrl;
  }

  if (Platform.OS === "web") {
    return "http://localhost:8000";
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:8000";
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      return `http://${host}:8000`;
    }
  }

  return "http://localhost:8000";
}

export const api = axios.create({
  baseURL: resolveBaseUrl(),
  timeout: 10000,
});
