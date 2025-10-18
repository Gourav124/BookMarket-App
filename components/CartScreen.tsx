import { Alert, Image, ScrollView, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Cart = {
  id: number;
  buyer_id: number;
  quantity: number;
  title: string;
  price: number;
};

type CartScreenProps = {
  buyerId?: number | null;
};

const CartScreen = ({ buyerId: propBuyerId }: CartScreenProps) => {
  const [cartItems, setCartItems] = useState<Cart[]>([]);
  const [loading, setLoading] = useState(false);
  const [buyerId, setBuyerId] = useState<number | null>(propBuyerId || null);

  // Fallback to get buyerId from AsyncStorage if not provided
  useEffect(() => {
    const getBuyerId = async () => {
      if (!buyerId) {
        try {
          // Try to get buyer ID by fetching from server using buyer name
          const buyerName = await AsyncStorage.getItem("buyerName");
          if (buyerName) {
            const res = await fetch(`https://bookmarket-backend.vercel.app/users/${buyerName}`);
            const roles = await res.json();
            const buyerRole = roles.find((r: { role: string }) => r.role === "buyer");
            if (buyerRole) {
              setBuyerId(buyerRole.id);
            }
          } else {
            // Fallback to stored ID if no buyer name
            const storedId = await AsyncStorage.getItem("id");
            if (storedId) {
              setBuyerId(parseInt(storedId, 10));
            }
          }
        } catch (error) {
          console.error("Error getting buyer ID from storage:", error);
        }
      }
    };
    getBuyerId();
  }, [buyerId]);

  const fetchCart = async () => {
    try {
      console.log("Fetching cart for buyerId:", buyerId);
      if (!buyerId) {
        console.log("No buyer id provided");
        setCartItems([]);
        return;
      }

      setLoading(true);
      const res = await fetch(`https://bookmarket-backend.vercel.app/cart/${buyerId}`);
      const data = await res.json();
      console.log("Cart data received:", data);
      setCartItems(data);
    } catch (err) {
      console.error("Error fetching carts!", err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart items once when screen loads
  useEffect(() => {
    fetchCart();
  }, [buyerId]);

  // Remove item from cart
  const removeFromCart = async (cartId: number) => {
    try {
      const res = await fetch(`https://bookmarket-backend.vercel.app/cart/${cartId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        Alert.alert("Book removed from cart");
        fetchCart(); // 🔄 refresh cart from backend
      } else {
        Alert.alert("Failed to remove item");
      }
    } catch (err) {
      console.error("Error removing from cart:", err);
    }
  };

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );


  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#dff9fb",
        alignItems: "center",
      }}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Cart</Text>
      </View>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color="#0984e3" />
            <Text style={styles.loadingText}>Loading your cart...</Text>
          </View>
        ) : cartItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>🛒</Text>
            <Text style={styles.emptyStateTitle}>Your Cart is Empty</Text>
            <Text style={styles.emptyStateMessage}>Add some books to your cart to see them here!</Text>
          </View>
        ) : (
          <>
            {cartItems.map(item => (
              <View
                key={item.id}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 15,
                  backgroundColor: "white",
                  padding: 12,
                  borderRadius: 8,
                  alignItems: "center",
                }}
              >
                <View style={{ padding: 10, marginRight: 30, width: "60%" }}>
                  <Text
                    style={{ fontSize: 18, fontWeight: "bold" }}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text style={{ fontWeight: "500", marginTop: 10 }}>
                    Quantity : {item.quantity}
                  </Text>
                  <Text
                    style={{
                      marginTop: 10,
                      color: "green",
                      fontWeight: "bold",
                      fontSize: 15,
                    }}
                  >
                    ₹{item.price}
                  </Text>
                </View>
                <View style={{ alignItems: "center", padding: 10 }}>
                  <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                    <Text style={{ color: "red" }}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <View
              style={{
                backgroundColor: "white",
                padding: 12,
                flexDirection: "row",
                justifyContent: "space-between",
                borderRadius: 8,
                marginBottom: 40,
              }}
            >
              <Text style={{ fontSize: 20 }}>Total Price</Text>
              <Text style={{ fontSize: 20 }}>₹{totalPrice.toFixed(2)}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default CartScreen;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#EAF6FB',
    borderRadius: 10,
    padding: 16,
    marginRight: 12,
    width: "100%",
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 20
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
    marginBottom: 10,
    marginLeft: 40
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    padding: 10
  }
})

