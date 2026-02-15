import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ReviewCardProps {
  review: {
    profiles: any;
    ocr_verified: any;
    image_url: any;
    packaging_rating: number;
    results_rating: number;
    value_rating: number;
    affiliate_link: any;
    id: string;
    product_name: string;
    review_text?: string;
  };
}

export default function ReviewCard({ review }: ReviewCardProps) {
  return (
    <View style={styles.reviewCard}>
      {/* Profile + Time */}
      <View style={styles.reviewHeader}>
        <Image
          source={{
            uri:
              review.profiles?.avatar_url || "https://via.placeholder.com/40",
          }}
          style={styles.avatar}
        />
        <View style={styles.userInfo}>
          <Text style={styles.reviewerName}>
            {review.profiles?.name || "Anonymous"}
          </Text>
          <Text style={styles.timeAgo}>2h ago</Text>
        </View>
        {review.ocr_verified && (
          <Text style={styles.scannedBadge}>📷 SCANNED</Text>
        )}
      </View>

      {/* Product Photo
      {review.image_url && (
        <Image source={{ uri: review.image_url }} style={styles.productImage} />
      )} */}

      {/* Product + Ratings */}
      <Text style={styles.productName}>{review.product_name}</Text>
      <View style={styles.ratingsRow}>
        <Text>📦 {review.packaging_rating} ⭐</Text>
        <Text>🧴 {review.results_rating} ⭐</Text>
        <Text>💰 {review.value_rating} ⭐</Text>
      </View>

      {/* Review Text */}
      {/* {review.review_text && (
        <Text style={styles.reviewText}>{review.review_text}</Text>
      )} */}

      {/* Nykaa Affiliate Link */}
      {review.affiliate_link && (
        <TouchableOpacity style={styles.nykaaButton}>
          <Text style={styles.nykaaText}>🛒 Buy on Nykaa</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  reviewCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12 },
  userInfo: {
    flexDirection: "column",
    gap: 4,
  },
  reviewerName: { fontWeight: "bold", fontSize: 16, color: "#333" },
  timeAgo: { fontSize: 12, color: "#666" },
  scannedBadge: {
    backgroundColor: "#10B981",
    color: "white",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 10,
    marginLeft: "auto",
  },
  productImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  productName: { fontSize: 18, fontWeight: "600", marginBottom: 8 },
  ratingsRow: { flexDirection: "row", gap: 16, marginBottom: 8 },
  reviewText: { color: "#555", lineHeight: 20, marginBottom: 12 },
  nykaaButton: {
    backgroundColor: "#F59E0B",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  nykaaText: { color: "white", fontWeight: "600" },
});
