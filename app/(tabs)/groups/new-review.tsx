// app/(tabs)/new-review.tsx
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../../supabase"; // Your Supabase client

export default function NewReview() {
  const { id } = useLocalSearchParams();
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("Makeup");
  const [image, setImage] = useState(null as string | null);
  const [packagingRating, setPackagingRating] = useState(0);
  const [resultsRating, setResultsRating] = useState(0);
  const [valueRating, setValueRating] = useState(0);
  const [sideEffectsRating, setSideEffectsRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [affiliateLink, setAffiliateLink] = useState("");
  const [ocrVerified, setOcrVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const categories = ["Makeup", "Skincare", "Haircare", "Fragrance", "Other"];

  //TODO: Add edit review functionality

  // useEffect(() => {
  //   if (reviewId) {
  //     fetchReview();
  //   }
  // }, [reviewId]);

  // const fetchReview = async () => {
  //   const { data, error } = await supabase
  //     .from("reviews")
  //     .select("*")
  //     .eq("id", reviewId)
  //     .single();

  //   if (error) {
  //     console.error("Error fetching review:", error);
  //   } else {
  //     console.log("Review data is owner :", isOwner);
  //     // Pre-fill form with existing review data
  //     setProductName(data?.product_name || "");
  //     setCategory(data?.category || "Makeup");
  //     setImage(data?.image_url || null);
  //     setPackagingRating(data?.packaging_rating || 0);
  //     setResultsRating(data?.results_rating || 0);
  //     setValueRating(data?.value_rating || 0);
  //     setSideEffectsRating(data?.side_effects_rating || 0);
  //     setReviewText(data?.review_text || "");
  //     setAffiliateLink(data?.affiliate_link || "");
  //   }
  // };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setOcrVerified(true); // Mark as verified for photo upload
    }
  };

  const uploadImage = async (uri: string) => {
    const uriParts = uri.split(".");
    const extension = uriParts[uriParts.length - 1].toLowerCase();
    const filename = `${id}/${Date.now()}.${extension}`;

    const response = await fetch(uri);
    const blob = await response.blob();

    const contentType = blob.type || `image/${extension}`;

    console.log("Uploading image with content type:", contentType);

    const { data, error } = await supabase.storage
      .from("reviews")
      .upload(filename, uri, {
        contentType,
        upsert: true,
        cacheControl: "3600",
      });

    console.log("Upload response:", { data, error });
    if (error) throw error;
    console.log("Image uploaded:", data);
    return supabase.storage.from("reviews").getPublicUrl(filename).data
      .publicUrl;
  };

  const submitReview = async () => {
    if (!productName || packagingRating === 0) {
      Alert.alert("Please enter product name and at least packaging rating");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.id) {
      Alert.alert("Authentication required", "Please log in to post a review");
      return;
    }

    setLoading(true);
    try {
      let imageUrl = null;
      if (image) {
        imageUrl = await uploadImage(image);
      }

      const { error } = await supabase.from("reviews").insert({
        group_id: id,
        uid: user?.id,
        product_name: productName,
        category,
        image_url: imageUrl,
        packaging_rating: packagingRating,
        results_rating: resultsRating,
        value_rating: valueRating,
        side_effects_rating: sideEffectsRating,
        review_text: reviewText,
        affiliate_link: affiliateLink,
        ocr_verified: ocrVerified,
      });

      if (error) throw error;

      Alert.alert("Success", "Review posted to group!");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const RatingStars = ({
    rating,
    onPress,
  }: {
    rating: number;
    onPress: (rating: number) => void;
  }) => (
    <View style={styles.ratingContainer}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onPress(star)}>
          <Ionicons
            name={star <= rating ? "star" : "star-outline"}
            size={28}
            color={star <= rating ? "#FFD700" : "#ccc"}
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContent}>
        <Text style={styles.title}>New Review</Text>

        {/* Image Picker */}
        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          <Ionicons name="image-outline" size={24} color="#666" />
          <Text style={styles.imageButtonText}>Add Product Photo</Text>
        </TouchableOpacity>
        {image && <Image source={{ uri: image }} style={styles.imagePreview} />}

        {/* Product Details */}
        <TextInput
          style={styles.input}
          placeholder="Product Name (e.g. Lakme Rouge Lipstick)"
          value={productName}
          onChangeText={setProductName}
        />

        <View style={styles.categoryContainer}>
          <Text style={styles.sectionTitle}>Category: </Text>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                category === cat && styles.categoryButtonActive,
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  category === cat && styles.categoryButtonTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Ratings */}
        <Text style={styles.sectionTitle}>Ratings (1-5 Stars):</Text>
        <View style={styles.ratingSection}>
          <Text style={styles.ratingLabel}>Packaging</Text>
          <RatingStars rating={packagingRating} onPress={setPackagingRating} />
        </View>
        <View style={styles.ratingSection}>
          <Text style={styles.ratingLabel}>Results</Text>
          <RatingStars rating={resultsRating} onPress={setResultsRating} />
        </View>
        <View style={styles.ratingSection}>
          <Text style={styles.ratingLabel}>Value</Text>
          <RatingStars rating={valueRating} onPress={setValueRating} />
        </View>
        <View style={styles.ratingSection}>
          <Text style={styles.ratingLabel}>Side Effects</Text>
          <RatingStars
            rating={sideEffectsRating}
            onPress={setSideEffectsRating}
          />
        </View>

        {/* Review Text */}
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Optional review (160 chars max)"
          value={reviewText}
          onChangeText={setReviewText}
          multiline
          maxLength={160}
        />

        {/* Affiliate Link */}
        <TextInput
          style={[styles.input, { marginBottom: 80 }]}
          placeholder="Optional: Nykaa/Amazon link"
          value={affiliateLink}
          onChangeText={setAffiliateLink}
        />
      </ScrollView>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.disabledButton]}
          onPress={submitReview}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading
              ? "Posting..."
              : `Post to Group ${ocrVerified ? "📷" : ""}`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    padding: 20,
  },
  scrollContent: {
    padding: 5,
    paddingBottom: 300,
    flexGrow: 1,
  },
  buttonContainer: {
    position: "absolute",
    bottom: 20,
    left: 5,
    right: 5,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  imageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageButtonText: {
    marginLeft: 10,
    fontSize: 16,
    color: "#007AFF",
  },
  imagePreview: {
    width: 200,
    height: 200,
    borderRadius: 12,
    alignSelf: "center",
    marginBottom: 15,
  },
  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 8,
    backgroundColor: "#f0f0f0",
  },
  categoryButtonActive: {
    backgroundColor: "#007AFF",
  },
  categoryButtonText: {
    color: "#666",
  },
  categoryButtonTextActive: {
    color: "white",
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
    color: "#333",
  },
  ratingSection: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    color: "#333",
  },
  ratingContainer: {
    flexDirection: "row",
  },
  submitButton: {
    backgroundColor: "#007AFF",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
});
