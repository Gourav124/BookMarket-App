import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, Alert, Image, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import { FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

type SellerBookScreenProps = {
  sellerId: number | null;
};

const SellerBookScreen = ({ sellerId: propSellerId }: SellerBookScreenProps) => {
  console.log("SellerBookScreen received sellerId:", propSellerId);

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [sellerId, setSellerId] = useState<number | null>(propSellerId || null);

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

  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0.0);
  const [stock, setStock] = useState(0);
  const [imageUrl, setImageurl] = useState("");

useEffect(() => {
  fetchSellerBooks();
}, [sellerId]);

const fetchSellerBooks = async () => {
  try {
    if (!sellerId) {
      console.log("No seller id provided");
      setBooks([]);
      return;
    }

    setLoading(true);
    const res = await fetch(`https://bookmarket-backend.vercel.app/books/${sellerId}`);
    const data = await res.json();
    setBooks(data);
  } catch (err) {
    console.error("error fetching seller books!", err);
    setBooks([]);
  } finally {
    setLoading(false);
  }
};

const addBook = async () => {
  console.log("Add book - sellerId:", sellerId);
  if (!sellerId) {
    Alert.alert("Error", "No seller ID available. Please make sure you have created a seller account.");
    return;
  }

  if (
    title.length === 0 ||
    description.length === 0 ||
    price === 0.0 ||
    imageUrl.length === 0
  ) {
    Alert.alert("Please fill all fields");
    return;
  }

  try {
    const response = await fetch("https://bookmarket-backend.vercel.app/books", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        seller_id: sellerId,
        title: title,
        description: description,
        price: price,
        stock: stock,
        image_url: imageUrl,
      }),
    });

    const result = await response.json();
    Alert.alert("Book Added!");

    setTitle("");
    setDescription("");
    setPrice(0.0);
    setStock(0);
    setImageurl("");

    fetchSellerBooks();
  } catch (error) {
    Alert.alert("Error adding book!");
  }
};


  return (
    <View style={{ flex: 1, backgroundColor: '#dff9fb', }}>

      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Add Book</Text>

            <Text style = {{marginLeft:3,marginBottom:3}}>Book Title</Text>
            <TextInput
              placeholder="Enter Title"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />

            <Text style = {{marginLeft:3,marginBottom:3}}>Description</Text>
            <TextInput
              placeholder="Enter Description"
              value={description}
              onChangeText={setDescription}
              style={styles.input}
              multiline
            />

            <Text style = {{marginLeft:3,marginBottom:3}}>Price</Text>
            <TextInput
              placeholder="Price"
              value={price.toString()}
              onChangeText={(val) => setPrice(parseInt(val) || 0)}
              keyboardType="numeric"
              style={styles.input}
            />

            <Text style = {{marginLeft:3,marginBottom:3}}>Stock</Text>
            <TextInput
              placeholder="Stock"
              value={stock.toString()}
              onChangeText={(val) => setStock(parseInt(val) || 0)}
              keyboardType="numeric"
              style={styles.input}
            />

            <Text style = {{marginLeft:3,marginBottom:3}}>Image URL</Text>
            <TextInput
              placeholder="ImageUrl"
              value={imageUrl}
              onChangeText={setImageurl}
              style={styles.input}
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "grey" }]}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "blue" }]}
                onPress={addBook}
              >
                <Text style={styles.buttonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Text style={{ fontSize: 20, marginLeft: 23, marginTop: 10, fontWeight: 'bold',color:'#2c3e50' }}>My Books</Text>
      <View style={{ padding: 16, alignItems: 'center', marginBottom: 20 }}>
      {loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color="#0984e3" />
            <Text style={styles.loadingText}>Loading your books...</Text>
          </View>
        ) : books.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>📚</Text>
            <Text style={styles.emptyStateTitle}>No Books Added Yet</Text>
            <Text style={styles.emptyStateMessage}>Start building your book collection by adding your first book!</Text>
          </View>
        ) : (
          <View style = {{marginLeft:10,marginRight:10}}>
        <FlatList
          data={books}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {
                item.image_url && (
                  <Image source={{ uri: item.image_url }} style={styles.image} />
                )
              }
              <View style={{ padding: 10, alignItems: 'flex-start' }}>
                <Text style={{ fontWeight: 'semibold', fontSize: 18 }} numberOfLines={2}>{item.title}</Text>
                <Text style={{ marginTop: 10 }} numberOfLines={2}>{item.description}</Text>
                <Text style={{ marginTop: 10, fontWeight: 'bold', fontSize: 18 }}>₹ {item.price}</Text>
                <Text
                  style={{
                    fontSize: 16,
                    marginTop: 8,
                    color: item.stock === 0 ? "red" : "green",
                    fontWeight: "bold"
                  }}
                >
                  {item.stock === 0 ? "Out of Stock" : "In Stock"}
                </Text>
              </View>
            </View>

          )}
        />
        </View>
        )}
        
      </View>
      <TouchableOpacity style={styles.fab} onPress={() => setVisible(true)}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  )
}

export default SellerBookScreen;

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#0984e3",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  fabIcon: {
    fontSize: 28,
    color: "white",
    fontWeight: "bold",
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    padding: 12,
    borderRadius: 8,
    width: "45%",
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  card: {
    backgroundColor: '#EAF6FB',
    borderRadius: 16,
    padding: 16,
    width: "100%",
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 20
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
    resizeMode: 'contain'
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
});