import { View, Text, Image, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import FontAwesome from '@react-native-vector-icons/fontawesome'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import CartScreen from './CartScreen'
import OrderScreen from './OrderScreen'
import BuyerBookScreen from './BuyerBookScreen'
import SellerBookScreen from './SellerBookScreen'
import AsyncStorage from '@react-native-async-storage/async-storage'

const Tab = createBottomTabNavigator();

type Book = {
  id: number;
  title: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  seller_id: number;
  seller_name: string;
}

type User = {
  id: number;
  name: string;
  role: string;
}

export type RootStackParamList = {
  Home: undefined;
  Description: { books: Book };
  Cart: undefined;
};

const HomeScreen = () => {

  const [buyerId, setBuyerId] = useState<number | null>(null);
  const [sellerId, setSellerId] = useState<number | null>(null);
  const [isSeller, setIsSeller] = useState(false);


  useEffect(() => {
    const fetchUserRoles = async () => {
      try {
        // Get both buyer and seller names from AsyncStorage
        const buyerName = await AsyncStorage.getItem("buyerName");
        const sellerName = await AsyncStorage.getItem("sellerName");

        console.log("Buyer name:", buyerName, "Seller name:", sellerName);

        // Fetch buyer account if buyer name exists
        if (buyerName) {
          try {
            const buyerRes = await fetch(`http://10.0.2.2:6000/users/${buyerName}`);
            const buyerRoles = await buyerRes.json();
            console.log("Fetched buyer roles:", buyerRoles);

            const buyerRole = buyerRoles.find((r: { role: string }) => r.role === "buyer");
            if (buyerRole) {
              console.log("Setting buyerId:", buyerRole.id);
              setBuyerId(buyerRole.id);
            }
          } catch (err) {
            console.error("Error fetching buyer roles:", err);
          }
        }

        // Fetch seller account if seller name exists
        if (sellerName) {
          try {
            const sellerRes = await fetch(`http://10.0.2.2:6000/users/${sellerName}`);
            const sellerRoles = await sellerRes.json();
            console.log("Fetched seller roles:", sellerRoles);

            const sellerRole = sellerRoles.find((r: { role: string }) => r.role === "seller");
            if (sellerRole) {
              console.log("Setting sellerId:", sellerRole.id);
              setSellerId(sellerRole.id);
            }
          } catch (err) {
            console.error("Error fetching seller roles:", err);
          }
        }
      } catch (err) {
        console.error("Error fetching roles:", err);
      }
    };

    fetchUserRoles();
  }, []);


  const activeId = isSeller ? sellerId : buyerId;

  // Debug logging
  useEffect(() => {
    console.log("Current state - isSeller:", isSeller, "buyerId:", buyerId, "sellerId:", sellerId, "activeId:", activeId);
  }, [isSeller, buyerId, sellerId, activeId]);

  useEffect(() => {
    if (!activeId) return;

    const fetchData = async () => {
      try {
        if (isSeller) {
          const res = await fetch(
            `http://10.0.2.2:6000/books?seller_id=${activeId}`
          );
          const data = await res.json();
          console.log("Seller books:", data);
        } else {
          const res = await fetch(`http://10.0.2.2:6000/cart/${activeId}`);
          const data = await res.json();
          console.log("Buyer cart:", data);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, [isSeller, activeId]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'white', height: 70, padding: 12, width: '100%' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'white' }}>
            <Image source={{ uri: 'https://images.icon-icons.com/504/PNG/512/child-reading-book_icon-icons.com_49243.png' }} style={{ width: 50, height: 50 }} />
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginLeft: 10 }}>BookMarket</Text>
          </View>


          <TouchableOpacity
            onPress={() => setIsSeller(!isSeller)}
            style={{
              flexDirection: 'row',
              backgroundColor: '#ecf0f1',
              borderRadius: 5,
              alignItems: 'center',
              padding: 12,
            }}>
            <FontAwesome name={isSeller ? "shopping-bag" : "user"} size={15} color="#7f8c8d" />
            <Text style={{ color: '#7f8c8d', fontWeight: 'bold', marginLeft: 8 }}>{isSeller ? "Switch to buyer" : "Switch to seller"}</Text>
          </TouchableOpacity>

        </View>
        {isSeller ? <SellerTabs sellerId={sellerId} /> : <BuyerTabs buyerId={buyerId} />}
      </View>
    </SafeAreaView>
  )
}

export default HomeScreen

function SellerTabs({ sellerId }: { sellerId: number | null }) {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name='My Books'
        options={{
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="book" size={size} color={color} />
          ),
          headerShown: false
        }}
      >
        {() => <SellerBookScreen sellerId={sellerId} />}
      </Tab.Screen>

      <Tab.Screen
        name='Orders'
        options={{
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="cart-arrow-down" size={size} color={color} />
          ),
          headerShown: false
        }}
      >
        {() => <OrderScreen sellerId={sellerId} />}
      </Tab.Screen>
    </Tab.Navigator>
  )
}

function BuyerTabs({ buyerId }: { buyerId: number | null }) {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name='Books'
        options={{
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="book" size={size} color={color} />
          ),
          headerShown: false
        }}
      >
        {() => <BuyerBookScreen buyerId={buyerId} />}
      </Tab.Screen>

      <Tab.Screen
        name='Cart'
        options={{
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="cart-plus" size={size} color={color} />
          ),
          headerShown: false
        }}
      >
        {() => <CartScreen buyerId={buyerId} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}