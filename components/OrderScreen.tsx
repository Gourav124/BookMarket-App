import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";

type Order = {
  id: number;
  title: string;
  price: number;
  status: string;
  buyer_name: string;
};

type OrderScreenProps = {
  sellerId: number | null;
};

const OrdersScreen = ({ sellerId: propSellerId }: OrderScreenProps) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [sellerId, setSellerId] = useState<number | null>(propSellerId || null);

  console.log("OrderScreen received sellerId:", propSellerId);

  // Fallback to get sellerId from AsyncStorage if not provided
  useEffect(() => {
    const getSellerId = async () => {
      if (!sellerId) {
        try {
          // Try to get seller ID by fetching from server using seller name
          const sellerName = await AsyncStorage.getItem("sellerName");
          if (sellerName) {
            const res = await fetch(`https://bookmarket-backend.vercel.app/users/${sellerName}`);
            const roles = await res.json();
            const sellerRole = roles.find((r: { role: string }) => r.role === "seller");
            if (sellerRole) {
              setSellerId(sellerRole.id);
            }
          } else {
            // Fallback to stored ID if no seller name
            const storedId = await AsyncStorage.getItem("id");
            if (storedId) {
              setSellerId(parseInt(storedId, 10));
            }
          }
        } catch (error) {
          console.error("Error getting seller ID from storage:", error);
        }
      }
    };
    getSellerId();
  }, [sellerId]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        console.log("Fetching orders for sellerId:", sellerId);
        if (!sellerId) {
          console.log("No seller id provided");
          setOrders([]);
          return;
        }

        setLoading(true);
        const res = await fetch(`https://bookmarket-backend.vercel.app/orders/${sellerId}`);
        const data = await res.json();
        console.log("Orders data received:", data);
        setOrders(data);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setOrders([]);
        Alert.alert("Error fetching orders!");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [sellerId]);

  // Function to update status
  const updateStatus = async (orderId: number, newStatus: string) => {
    try {
      const res = await fetch(`https://bookmarket-backend.vercel.app/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      const updatedOrder = await res.json();

      // Update UI immediately
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: updatedOrder.status } : o))
      );

      Alert.alert("Success", `Order status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order status:", error);
      Alert.alert("Error", "Could not update status");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
      </View>
      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color="#0984e3" />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>📦</Text>
          <Text style={styles.emptyStateTitle}>No Orders Yet</Text>
          <Text style={styles.emptyStateMessage}>Orders from customers will appear here once they place orders for your books.</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.buyerName}>Ordered by: {item.buyer_name}</Text>
              <Text style={styles.price}>₹ {item.price}</Text>

              <Text style={styles.label}>Order Status:</Text>
              <Picker
                selectedValue={item.status}
                onValueChange={(value) => updateStatus(item.id, value)}
                style={styles.picker}
              >
                <Picker.Item label="Pending" value="pending" />
                <Picker.Item label="Confirmed" value="confirmed" />
                <Picker.Item label="Shipped" value="shipped" />
                <Picker.Item label="Delivered" value="delivered" />
                <Picker.Item label="Cancelled" value="cancelled" />
              </Picker>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#dff9fb"
  },
  emptyText: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 20
  },
  card: {
    backgroundColor: "white",
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold"
  },
  buyerName: {
    fontSize: 14,
    color: "#7f8c8d",
    marginTop: 2,
  },
  price: {
    fontSize: 16,
    color: "green",
    marginTop: 5
  },
  label: {
    fontSize: 14,
    marginTop: 10
  },
  picker: {
    height: 60,
    width: "100%",
     backgroundColor: '#ecf0f1', 
     marginTop:10
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginTop: 12,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateMessage: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 22,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  }
});

export default OrdersScreen;
