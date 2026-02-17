import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../../supabase";
import ReviewCard from "../groups/ReviewCard";

export default function GroupDetail() {
  const { id } = useLocalSearchParams();
  const [showMenu, setShowMenu] = useState(false);
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetchGroupDetail();
    fetchReviews();
  }, [id]);

  const fetchGroupDetail = async () => {
    try {
      const { data } = await supabase
        .from("groups")
        .select("*")
        .eq("id", id)
        .single();
      setGroup(data);
    } catch (error) {
      console.error("Error fetching group:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("group_id", id)
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      console.error("Error fetching reviews:", error);
    } else {
      setReviews(data || []);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  //ToDO: Add review detail screen and navigate to it on review press. Pass review id as param and fetch review details in that screen. If user is owner of review, show edit option in that screen.
  // const handleReviewPress = async (review) => {
  //   const {
  //     data: { user },
  //   } = await supabase.auth.getUser();
  //   if (review.user_id === user?.id) {
  //     console.log("Navigating to review edit screen for review:", review.id);
  //     router.push(
  //       `/groups/new-review?id=${id}&reviewId=${review.id}&isOwner=true`,
  //     );
  //   } else {
  //     router.push(`/groups/new-review?id=${id}&reviewId=${review.id}&other=othersReview`);
  //   }
  // };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Header with Hamburger Menu */}
      <View
        style={{
          backgroundColor: "#10b981",
          paddingTop: 50,
          paddingBottom: 10,
          paddingLeft: 20,
          paddingRight: 20,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Hamburger Menu Button */}
        <TouchableOpacity
          onPress={() => setShowMenu(!showMenu)}
          style={{
            width: 10,
            height: 30,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <View
            style={{ width: 28, height: 20, justifyContent: "space-around" }}
          >
            <View
              style={{ height: 2, backgroundColor: "white", width: "100%" }}
            />
            <View
              style={{ height: 2, backgroundColor: "white", width: "100%" }}
            />
            <View
              style={{ height: 2, backgroundColor: "white", width: "100%" }}
            />
          </View>
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            color: "white",
            textAlign: "center",
          }}
        >
          {group?.name || "Group Detail"}
        </Text>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 24 }}>
        {/* Menu Dropdown */}
        {showMenu && (
          <View
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: "60%",
              backgroundColor: "white",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
              zIndex: 100,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                router.push(`/groups/new-review?id=${id}`);
                setShowMenu(false);
              }}
              style={{
                padding: 16,
                borderBottomWidth: 1,
                borderBottomColor: "#e5e7eb",
              }}
            >
              <Text
                style={{ fontSize: 16, color: "#10b981", fontWeight: "600" }}
              >
                New Review
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                router.push(`/groups/join-group?id=${id}&from=groupdetail`);
                setShowMenu(false);
              }}
              style={{ padding: 16 }}
            >
              <Text
                style={{ fontSize: 16, color: "#10b981", fontWeight: "600" }}
              >
                Add Member
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                router.push(`/auth/logout`);
                setShowMenu(false);
              }}
              style={{ padding: 16 }}
            >
              <Text
                style={{ fontSize: 16, color: "#10b981", fontWeight: "600" }}
              >
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Group Details Card */}
        <View style={styles.container}>
          <TouchableOpacity onPress={() => setShowMenu(false)}>
            <View style={{ marginBottom: 16 }}>
              <Text style={styles.groupName}>GROUP NAME</Text>
              <Text style={styles.groupNameText}>{group?.name || "N/A"}</Text>
            </View>

            <View style={{ marginBottom: 16 }}>
              <Text style={styles.createdOn}>CREATED ON</Text>
              <Text style={styles.createdOnValue}>
                {formatDate(group?.created_at)}
              </Text>
            </View>

            <View style={styles.membersContainer}>
              <View>
                <Text style={styles.membersLabel}>MEMBERS</Text>
                <Text style={styles.membersValue}>
                  {group?.members?.length || 0} members
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
        <View>
          <FlatList
            data={reviews}
            renderItem={({ item }) => (
              // <TouchableOpacity onPress={() => handleReviewPress(item)}>
              <ReviewCard review={item} />
              // </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={
              <Text style={styles.feedTitle}>Recent Reviews</Text>
            }
            ListFooterComponent={
              <View style={styles.footerSpacer}>
                <TouchableOpacity
                  onPress={() => router.push(`/groups/new-review?id=${id}`)}
                  style={styles.newReviewButton}
                >
                  <Text style={styles.newReviewButtonText}> New Review </Text>
                </TouchableOpacity>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  groupName: { fontSize: 12, color: "#888", fontWeight: "600" },
  groupNameText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 4,
  },
  createdOn: { fontSize: 12, color: "#888", fontWeight: "600" },
  createdOnValue: { fontSize: 16, color: "#333", marginTop: 4 },
  membersContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  membersLabel: { fontSize: 12, color: "#888", fontWeight: "600" },
  membersValue: { fontSize: 16, color: "#333", marginTop: 4 },
  feedTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#10b981",
    marginBottom: 12,
  },
  footerSpacer: {
    paddingVertical: 200,
    alignItems: "center",
  },
  newReviewButton: {
    backgroundColor: "#10B981",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  newReviewButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
