/**
 * CachedImage Component
 * Image component with local filesystem caching
 * TiltedTrades Mobile
 */

import React, { memo, useState, useEffect } from "react";
import {
  ImageStyle,
  StyleSheet,
  View,
  ImageSourcePropType,
} from "react-native";
import { Image } from "expo-image";
import * as FileSystem from "expo-file-system";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

/**
 * Props for the CachedImage component.
 */
export interface CachedImageProps {
  /** The remote URI of the image */
  uri: string;
  /** Optional styles for the image component */
  style?: ImageStyle;
  /** A placeholder image to display while loading or when offline */
  placeholder?: ImageSourcePropType;
  /** An optional key to use for caching. Defaults to a hash of the URI */
  cacheKey?: string;
  /** Content fit mode */
  contentFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
}

const CACHE_DIR = `${FileSystem.cacheDirectory}images/`;

// Function to ensure the cache directory exists.
const ensureCacheDirExists = async () => {
  const dirInfo = await FileSystem.getInfoAsync(CACHE_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
  }
};

// A simple hash function for creating a file name from the URI.
const hashUri = (uri: string) => {
  let hash = 0;
  for (let i = 0; i < uri.length; i++) {
    const char = uri.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
};

/**
 * An image component that caches images locally.
 * It will display a placeholder while the image is loading,
 * or if the device is offline and the image is not yet cached.
 */
export const CachedImage = memo(function CachedImage({
  uri,
  style,
  placeholder,
  cacheKey: providedCacheKey,
  contentFit = "cover",
}: CachedImageProps) {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const { isConnected } = useNetworkStatus();

  useEffect(() => {
    let isMounted = true;

    const loadAndCacheImage = async () => {
      if (!uri) {
        return;
      }

      try {
        await ensureCacheDirExists();

        const cacheKey = providedCacheKey || hashUri(uri);
        const fileExtension = uri.split(".").pop()?.split("?")[0] || "jpg";
        const localUri = `${CACHE_DIR}${cacheKey}.${fileExtension}`;

        const fileInfo = await FileSystem.getInfoAsync(localUri);

        if (fileInfo.exists) {
          if (isMounted) {
            setImageUri(localUri);
          }
        } else if (isConnected) {
          // Download if online and not cached
          try {
            const { uri: downloadedUri } = await FileSystem.downloadAsync(
              uri,
              localUri
            );
            if (isMounted) {
              setImageUri(downloadedUri);
            }
          } catch (e) {
            console.warn("Failed to download image:", e);
            if (isMounted) {
              setImageUri(null);
            }
          }
        } else {
          // Offline and not cached
          if (isMounted) {
            setImageUri(null);
          }
        }
      } catch (e) {
        console.warn("Error loading cached image:", e);
      }
    };

    loadAndCacheImage();

    return () => {
      isMounted = false;
    };
  }, [uri, isConnected, providedCacheKey]);

  // Show placeholder while loading or if no image available
  if (!imageUri) {
    if (placeholder) {
      return (
        <Image source={placeholder} style={style} contentFit={contentFit} />
      );
    }
    return <View style={[styles.placeholder, style]} />;
  }

  return (
    <Image source={{ uri: imageUri }} style={style} contentFit={contentFit} />
  );
});

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: "#1E293B",
  },
});
