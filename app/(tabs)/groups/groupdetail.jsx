import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../../../supabase";

export default function GroupDetail() {
  const { id } = useLocalSearchParams();
  const [showMenu, setShowMenu] = useState(false);
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGroupDetail();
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

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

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
                router.push(`/review?groupId=${id}`);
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
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 12,
            padding: 20,
            marginBottom: 24,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 3.84,
            elevation: 3,
          }}
        >
          <TouchableOpacity onPress={() => setShowMenu(false)}>
            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 12, color: "#888", fontWeight: "600" }}>
                GROUP NAME
              </Text>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#333",
                  marginTop: 4,
                }}
              >
                {group?.name || "N/A"}
              </Text>
            </View>

            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 12, color: "#888", fontWeight: "600" }}>
                CREATED ON
              </Text>
              <Text style={{ fontSize: 16, color: "#333", marginTop: 4 }}>
                {formatDate(group?.created_at)}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <View>
                <Text
                  style={{ fontSize: 12, color: "#888", fontWeight: "600" }}
                >
                  MEMBERS
                </Text>
                <Text style={{ fontSize: 16, color: "#333", marginTop: 4 }}>
                  {group?.members?.length || 0} members
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
