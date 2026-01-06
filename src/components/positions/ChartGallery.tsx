import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Modal,
  Pressable,
  StyleSheet,
  Alert,
  Dimensions,
  TouchableOpacity,
} from "react-native";

const theme = {
  primary: "#0F172A",
  secondary: "#1E293B",
  tertiary: "#334155",
  accent: "#3B82F6",
  "text-primary": "#F8FAFC",
  "text-secondary": "#CBD5E1",
};

export interface ChartGalleryProps {
  images: string[];
  onAddImage: () => void;
  onRemoveImage: (uri: string) => void;
}

export const ChartGallery: React.FC<ChartGalleryProps> = ({
  images,
  onAddImage,
  onRemoveImage,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const openImageModal = (uri: string) => {
    setSelectedImage(uri);
    setModalVisible(true);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
    setModalVisible(false);
  };

  const handleLongPress = (uri: string) => {
    Alert.alert(
      "Delete Image",
      "Are you sure you want to delete this image?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onRemoveImage(uri),
        },
      ],
      { cancelable: true },
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No charts to display.</Text>
      <TouchableOpacity style={styles.addButton} onPress={onAddImage}>
        <Text style={styles.addButtonText}>Add Chart</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Chart Gallery</Text>
        <TouchableOpacity style={styles.addButton} onPress={onAddImage}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {images.length === 0 ? (
        renderEmptyState()
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {images.map((uri) => (
            <Pressable
              key={uri}
              onPress={() => openImageModal(uri)}
              onLongPress={() => handleLongPress(uri)}
            >
              <Image source={{ uri }} style={styles.thumbnail} />
            </Pressable>
          ))}
        </ScrollView>
      )}

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeImageModal}
      >
        <View style={styles.modalContainer}>
          <Pressable style={styles.closeButton} onPress={closeImageModal}>
            <Text style={styles.closeButtonText}>✕</Text>
          </Pressable>
          <Image
            source={{ uri: selectedImage || undefined }}
            style={styles.fullscreenImage}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </View>
  );
};

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  addButton: {
    alignItems: "center",
    backgroundColor: theme.accent,
    borderRadius: 8,
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addButtonText: {
    color: theme["text-primary"],
    fontSize: 16,
    fontWeight: "bold",
  },
  closeButton: {
    padding: 10,
    position: "absolute",
    right: 20,
    top: 50,
    zIndex: 1,
  },
  closeButtonText: {
    color: theme["text-primary"],
    fontSize: 24,
    fontWeight: "bold",
  },
  container: {
    backgroundColor: theme.primary,
    paddingVertical: 16,
  },
  emptyContainer: {
    alignItems: "center",
    backgroundColor: theme.secondary,
    borderRadius: 8,
    height: 120,
    justifyContent: "center",
    marginHorizontal: 16,
    padding: 20,
  },
  emptyText: {
    color: theme["text-secondary"],
    fontSize: 16,
    marginBottom: 16,
  },
  fullscreenImage: {
    height: "80%",
    width: width,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  modalContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    flex: 1,
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  thumbnail: {
    backgroundColor: theme.secondary,
    borderColor: theme.tertiary,
    borderRadius: 8,
    borderWidth: 1,
    height: 100,
    marginRight: 12,
    width: 100,
  },
  title: {
    color: theme["text-primary"],
    fontSize: 20,
    fontWeight: "bold",
  },
});

export default ChartGallery;
