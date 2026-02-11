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
  const [groupName, setGroupName] = useState("");

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data } = await supabase
      .from("groups")
      .select("*")
      .eq("creator_id", user?.id)
      .order("created_at", { ascending: false });
    setGroups(data || []);
  };

  const createGroup = async () => {
    if (!groupName.trim()) return Alert.alert("Enter group name");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("groups")
      .insert({ creator_id: user.id, name: groupName.trim() });

    if (!error) {
      setGroupName("");
      fetchGroups();
      Alert.alert("🎉 Success", `${groupName} created! You\'re admin!`);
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Groups</Text>
      <Text style={styles.subtitle}>{groups.length} squads</Text>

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
});
