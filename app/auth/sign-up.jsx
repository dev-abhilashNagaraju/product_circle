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

export default function SignUp() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const sendOTP = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: `+91${phone}`,
      options: {
        data: {
          phone: `+91${phone}`,
        },
      },
    });
    setLoading(false);
    if (!error) {
      alert("OTP sent!");
      router.push("/auth/sign-in");
    } else {
      alert("Error: " + error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ProductCircle</Text>
      <Text style={styles.subtitle}>Private Product Reviews</Text>

      <TextInput
        style={styles.input}
        placeholder="9845123456"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={10}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={sendOTP}
        disabled={loading || phone.length < 10}
      >
        <Text style={styles.buttonText}>
          {loading ? "Sending..." : "Send OTP"}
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
    fontSize: 32,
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
  input: {
    borderWidth: 1,
    borderColor: "#00BCD4",
    padding: 15,
    borderRadius: 12,
    fontSize: 18,
    marginBottom: 20,
    backgroundColor: "white",
  },
  button: {
    backgroundColor: "#00BCD4",
    padding: 18,
    borderRadius: 12,
    marginTop: 10,
  },
  buttonDisabled: { backgroundColor: "#B0E0E6" },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});
