import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../../supabase";

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [preMadeGroups, setPreMadeGroups] = useState([]);
  const [groupName, setGroupName] = useState("");

  useEffect(() => {
    fetchGroups();
    fetchPreMadeGroups();
  }, []);

  const fetchGroups = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data } = await supabase
      .from("groups")
      .select("*") // Add member count
      .eq("creator_id", user?.id)
      .order("created_at", { ascending: false });
    setGroups(data || []);
  };

  const fetchPreMadeGroups = async () => {
    const { data } = await supabase
      .from("groups")
      .select("id, name, creator_id, category")
      .eq("public_join", true)
      .limit(5)
      .order("members", { ascending: false });
    setPreMadeGroups(data || []);
  };

  const createGroup = async () => {
    if (!groupName.trim()) return Alert.alert("Enter group name");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("groups").insert({
      creator_id: user.id,
      name: groupName.trim(),
      public_join: false, // Private by default
    });

    if (!error) {
      setGroupName("");
      fetchGroups();
      Alert.alert("🎉 Success", `${groupName} created! You're admin!`);
    } else {
      Alert.alert("Error", error.message);
    }
  };

  const renderGroup = ({ item }) => (
    <TouchableOpacity onPress={() => renderGroupDetail(item)}>
      <View style={styles.groupCard}>
        <Text style={styles.groupName}>{item.name}</Text>
        <Text style={styles.groupMembers}>
          {item.members?.length || 0} members •{" "}
          {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderGroupDetail = (group) => {
    //Alert.alert(group.name, `Members: ${group.members?.length || 0}`);
    router.push(`/(tabs)/groups/groupdetail?id=${group.id}`);
  };

  const joinGroup = (group) => {
    router.push(`/(tabs)/groups/join-group?id=${group.id}&from=preMadeGroups`);
  };

  return (
    <View style={styles.container}>
      {/* NEW: Pre-made groups section */}
      <Text style={styles.sectionTitle}>Quick Join</Text>
      <View style={styles.quickJoinContainer}>
        <FlatList
          data={preMadeGroups}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.preMadeCard}
              onPress={() => joinGroup(item)}
            >
              <Text style={styles.preMadeTitle}>{item.name}</Text>
              <Text style={styles.preMadeMembers}>
                {item.members?.count || 0} members
              </Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No popular squads yet</Text>
          }
          contentContainerStyle={styles.quickJoinContent}
        />
      </View>
      <Text style={styles.sectionTitle}>Create New</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Skincare Squad"
          value={groupName}
          onChangeText={setGroupName}
        />
        <TouchableOpacity style={styles.createButton} onPress={createGroup}>
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Your Squads ({groups.length})</Text>
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        renderItem={renderGroup}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Create your first squad!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F8F9FA" },
  quickJoinContainer: { height: 200, marginBottom: 14, overflow: "scroll" },
  quickJoinContent: { marginBottom: 5 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#00BCD4",
    marginBottom: 5,
  },
  subtitle: { fontSize: 16, color: "#666", marginBottom: 20 },
  inputContainer: { flexDirection: "row", gap: 10, marginBottom: 20 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#00BCD4",
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    backgroundColor: "white",
  },
  createButton: {
    backgroundColor: "#00BCD4",
    padding: 15,
    borderRadius: 12,
    minWidth: 80,
    justifyContent: "center",
  },
  createButtonText: { color: "white", fontWeight: "600", textAlign: "center" },
  groupCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  groupName: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  groupMembers: { fontSize: 14, color: "#666" },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#00BCD4",
    marginTop: 20,
    marginBottom: 10,
  },
  preMadeCard: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 140,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  preMadeTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  preMadeMembers: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
});
