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

    //Verify OTP
    const { error } = await supabase.auth.verifyOtp({
      phone: `+91${phone}`,
      token: otp,
      type: "sms",
    });

    if (error) {
      alert("Invalid OTP: " + error.message);
      setLoading(false);
      return;
    }

    //get auth user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // create profile with user id
    if (user) {
      const { error } = await supabase.from("profiles").insert({
        user_id: user?.id,
        name: "Anonymous",
        phone: `+91${phone}`, // Private by default
      });

      if (!error) {
        console.log("Profile created!");
      } else {
        alert("Error creating profile: " + error.message);
        return;
      }
    }

    console.log("User profile:", `+91${phone}`);

    const { data } = await supabase
      .from("group_invites")
      .select("*")
      .eq("phone", `+91${phone}`)
      .eq("used", false)
      .single();

    if (data) {
      // console.log("Adding user to group:", data?.group_id, user?.id);
      await supabase.rpc("append_group_member", {
        group_id: data?.group_id,
        member_id: user?.id,
      });

      await supabase
        .from("group_invites")
        .update({ used: true })
        .eq("id", data.id);
    }
    alert("Welcome to ProductCircle!");
    router.replace("/(tabs)/groups/group");
  };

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
