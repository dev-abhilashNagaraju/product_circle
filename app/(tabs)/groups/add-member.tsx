import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";
import { supabase } from "../../../supabase";

export default function AddMember() {
  const { groupId } = useLocalSearchParams();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const sendInvite = async () => {
    setLoading(true);

    const { data, error } = await supabase.functions.invoke("send-sms-invite", {
      body: {
        phone: phone.startsWith("+91")
          ? phone
          : `+91${phone.replace(/\D/g, "")}`,
        inviterName: "Abhilash",
        groupId: groupId,
      },
    });

    setLoading(false);
    if (!error) {
      Alert.alert("Invite sent", "Check your SMS for the invite link!");
      router.back();
    } else {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 30 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 20 }}>
        Add Member
      </Text>
      <TextInput
        placeholder="Enter mobile number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 3,
          padding: 15,
          marginBottom: 20,
        }}
      />

      <Button
        title={loading ? "Sending..." : "Send SMS Invite"}
        onPress={sendInvite}
        disabled={loading}
      />
    </View>
  );
}
