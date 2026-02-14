// app/(tabs)/join-group/[id].tsx (or your path)
import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { supabase } from "../../../supabase";

export default function JoinGroup() {
  const { id, from } = useLocalSearchParams(); // group id from route

  const screenTitle =
    from === "preMadeGroups"
      ? "Invite to Popular Group"
      : "Add Member to Group";

  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);

  const sendInvite = async () => {
    if (!phone.trim() || !phone.startsWith("+91")) {
      Alert.alert("Enter valid phone", "+91984567890 format");
      return;
    }

    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "send-sms-invite",
        {
          body: {
            phone: phone.startsWith("+91")
              ? phone
              : `+91${phone.replace(/\D/g, "")}`,
            inviterName: "Abhilash",
            groupId: id,
          },
        },
      );

      if (error) {
        Alert.alert("Error", error.message);
      } else {
        Alert.alert("✅ SMS Sent!", `Invite code sent to ${phone}`);
      }
    } catch (error) {
      Alert.alert("Failed", "Check your connection");
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{screenTitle}</Text>
      <Text style={styles.subtitle}>Send SMS invite</Text>

      <TextInput
        style={styles.phoneInput}
        placeholder="+919845678901"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        autoFocus
      />

      <TouchableOpacity
        style={[styles.sendButton, sending && styles.sendingButton]}
        onPress={sendInvite}
        disabled={sending}
      >
        <Text style={styles.sendButtonText}>
          {sending ? "Sending..." : "Send SMS Invite"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.helpText}>
        Recipient gets: "ProductCircle invite: abc123"
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
    justifyContent: "center",
    backgroundColor: "#F8F9FA",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#00BCD4",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 40,
  },
  phoneInput: {
    borderWidth: 2,
    borderColor: "#00BCD4",
    padding: 20,
    borderRadius: 16,
    fontSize: 18,
    backgroundColor: "white",
    marginBottom: 30,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButton: {
    backgroundColor: "#00BCD4",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
  },
  sendingButton: {
    backgroundColor: "#ccc",
  },
  sendButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  helpText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 20,
  },
});
