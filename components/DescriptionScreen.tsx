import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { RouteProp, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from './BuyerBookScreen';

type DescriptionScreenProps = {
  route: RouteProp<RootStackParamList, 'Description'>;
};

const DescriptionScreen = ({ route }: DescriptionScreenProps) => {

    const { books, buyerId: routeBuyerId } = route.params;
    const [buyerId, setBuyerId] = useState<number | null>(routeBuyerId || null);
    const [count, setCount] = useState(1);
    const [status,setStatus] = useState("pending");

    // Fallback to get buyerId from AsyncStorage if not provided in route params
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

    const addCart = async () => {
        console.log("Add to cart - buyerId:", buyerId);
        if (!buyerId) {
            Alert.alert("Error", "No buyer ID available. Please try again.");
            return;
        }

        try {
            const response = await fetch(`https://bookmarket-backend.vercel.app/cart`, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ buyer_id: buyerId, book_id: books.id, quantity: count, title: books.title, price: books.price })
            });

            const result = await response.json();
             if (response.status === 409 || result.message === "Book already in cart") {
      Alert.alert("Book is already in the cart!");
      return;
    }

    // ✅ Success case
    if (response.ok) {
      Alert.alert("Book Added into Cart!");
    } else {
      Alert.alert("Error", result.message || "Something went wrong");
    }
        } catch (error) {
            Alert.alert("Error");
        }
    }

        const placeOrder = async () => {
        console.log("Place order - buyerId:", buyerId);
        if (!buyerId) {
            Alert.alert("Error", "No buyer ID available. Please try again.");
            return;
        }

        try {
            const response = await fetch(`https://bookmarket-backend.vercel.app/orders`, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ buyer_id: buyerId, seller_id: books.seller_id, book_id: books.id, status: status })
            });

            const result = await response.json();
            Alert.alert("Order Placed!")
        } catch (error) {
            Alert.alert("Error");
        }
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#dff9fb' }}>
            <ScrollView>
                <View style={{ flex: 1, padding: 16 }}>
                    <View style={{ alignItems: 'center' }}>

                        {
                            books.image_url && (
                                <Image source={{ uri: books.image_url }} style={styles.image} />
                            )
                        }
                        <View style={{ padding: 16, alignItems: 'flex-start', justifyContent: 'center' }}>
                             <Text style={{ marginTop: 10, fontWeight: 'semibold', fontSize: 18 }} >{books.title}</Text>
                            <Text style={{ marginTop: 10, fontWeight: 'bold', fontSize: 25, color: 'green' }}>₹ {books.price}</Text>
                            <View style={{ marginTop: 10, flexDirection: 'row', backgroundColor: '#ecf0f1', padding: 8, alignItems: 'center', borderRadius: 10, width: 120, justifyContent: 'space-between' }}>
                                <TouchableOpacity onPress={() => setCount((prev) => Math.max(1, prev - 1))}>
                                    <Text style={{ fontSize: 25 }}>-</Text>
                                </TouchableOpacity>
                                <Text style={{ fontSize: 18 }}>{count}</Text>
                                <TouchableOpacity onPress={() => setCount((prev) => prev + 1)}>
                                    <Text style={{ fontSize: 18 }}>+</Text>
                                </TouchableOpacity>
                            </View>
                             <Text style={{ marginTop: 10, fontWeight: 'bold', fontSize: 15 }} >Description</Text>
                            <Text style={{ marginTop: 10, fontWeight: '400' }}>{books.description}</Text>
                        </View>

                    </View>

                </View>
            </ScrollView>
            <View
                style={{
                    // position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 70,
                   // marginBlockEnd: 50,
                    flexDirection: 'row'
                }}
            >
                <TouchableOpacity
                    style={[
                        styles.button,
                    ]}
                    onPress={() => {
                        Alert.alert("Book is added into Cart");
                        addCart();
                    }}

                >
                    <Text style={styles.buttonText}>
                        ADD TO CART
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.button2,
                    ]}
                    onPress={placeOrder}
                >
                    <Text style={styles.buttonText}>
                        PLACE ORDER
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default DescriptionScreen;

const styles = StyleSheet.create({
    buttonText: {
        color: "white",
        fontSize: 15,
        fontWeight: "bold",
    },
    button: {
        backgroundColor: "#f1c40f",
        flex: 0.5,
        alignItems: "center",
        justifyContent: "center",
    },
    button2: {
        backgroundColor: "#e67e22",
        flex: 0.5,
        alignItems: "center",
        justifyContent: "center",
    },
    image: {
        width: 300,
        height: 300,
        borderRadius: 8,
        marginBottom: 8,
        resizeMode: 'contain',
        marginTop: 20
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    name: {
        fontSize: 14,
        fontWeight: '500',
        alignSelf: 'flex-start'
    },
    price: {
        fontSize: 14,
        fontWeight: '500',
        alignSelf: 'flex-start'
    },
})