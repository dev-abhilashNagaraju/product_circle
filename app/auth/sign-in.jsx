import { useRouter } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../supabase";

export default function SignIn() {
  const [otp, setOtp] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const verifyOTP = async () => {
    setLoading(true);
    const { data, error } = await supabase.auth.verifyOtp({
      phone: `+91${phone}`,
      token: otp,
      type: "sms",
    });
    setLoading(false);

    if (data.user) {
      //Manual joining of groups if user is signing in for the first time using OTP
      const { data: invite } = await supabase
        .from("group_invites")
        .select("*")
        .eq("phone", phone)
        .eq("used", false)
        .single();

      if (invite) {
        await supabase.from("group_members").upsert({
          group_id: invite.group_id,
          user_id: data.user.id,
          role: "member",
        });
        await supabase
          .from("group_invites")
          .update({ used: true })
          .eq("id", invite.id);
      }
    }
    alert("Welcome to ProductCircle!");
    router.replace("/(tabs)/groups/group");
  };

  if (!error) {
    alert("Welcome to ProductCircle!");
    router.replace("/(tabs)/groups/group");
  } else {
    alert("Invalid OTP: " + error.message);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter OTP</Text>
      <Text style={styles.subtitle}>Sent to +91 {phone}</Text>

      <TextInput
        style={styles.input}
        placeholder="123456"
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
      />

      <TextInput
        style={[styles.input, { marginTop: 10 }]}
        placeholder="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={10}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={verifyOTP}
        disabled={loading || otp.length < 6}
      >
        <Text style={styles.buttonText}>
          {loading ? "Verifying..." : "Continue"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 40,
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
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: "#00BCD4",
    padding: 15,
    borderRadius: 12,
    fontSize: 18,
    backgroundColor: "white",
  },
  button: {
    backgroundColor: "#00BCD4",
    padding: 18,
    borderRadius: 12,
    marginTop: 20,
  },
  buttonDisabled: { backgroundColor: "#B0E0E6" },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});
