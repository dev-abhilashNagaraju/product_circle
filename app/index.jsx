// ...existing code...
"use client";
import { Link, useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { supabase } from "../supabase";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    const checkAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        const session = data?.session;
        if (mounted && session?.user) {
          // navigate to the tabs group screen in the (tabs) group
          router.replace("/(tabs)/groups/group");
        } else {
          router.replace("/auth/sign-up");
        }
      } catch (error) {
        // ignore or log if needed
        alert("Error checking auth: " + error.message);
      }
    };

    checkAuth();
    return () => {
      mounted = false;
    };
  }, [router]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ProductCircle</Text>
      <Text style={styles.subtitle}>Sister Skincare Squads</Text>

      <Link href="/(auth)" style={styles.button}>
        Start with Phone OTP
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#E91E63",
  },
  subtitle: {
    fontSize: 18,
    color: "#666",
    marginBottom: 40,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#E91E63",
    padding: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
// ...existing code...
