import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, Alert, Image, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import { FlatList } from 'react-native';
import { RouteProp, useNavigation } from '@react-navigation/native';

 export type RootStackParamList = {
  Description: { books: Book; buyerId?: number | null }; 
  Cart: undefined;
  Books:undefined;
};

type BuyerBookScreenProps = {
  route? : RouteProp<RootStackParamList, 'Books'>;
  buyerId?: number | null;
}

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


const BuyerBookScreen = ({ buyerId }:BuyerBookScreenProps) => {

  const navigation = useNavigation<any>();

  const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("https://bookmarket-backend.vercel.app/books")
      .then(res => res.json())
      .then(data => {
        setBooks(data);
      })
      .catch(err => {
        console.error("error fetching books!", err);
      })
  }, [])

  return (
    <View style={{ flex: 1, backgroundColor: '#dff9fb', }}>

      <Text style={{ fontSize: 22, marginLeft: 23, marginTop: 10, fontWeight: 'bold' }}>Discover Books</Text>
      <Text style={{ fontSize: 17, marginLeft: 23, marginTop: 10, fontWeight: '400' }}>Find your next favorite read from our curated collection</Text>
      <View style={{ padding: 16, alignItems: 'center', marginBottom: 80 }}>
         {loading ? (
                <View style={styles.loadingState}>
                  <ActivityIndicator size="large" color="#0984e3" />
                  <Text style={styles.loadingText}>Loading books...</Text>
                </View>
              ) : books.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateIcon}>📚</Text>
                  <Text style={styles.emptyStateTitle}>No books Yet</Text>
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
                <Text style={{ fontSize: 14, color: '#7f8c8d', marginTop: 2 }}>Sold by: {item.seller_name}</Text>
                <Text style={{ marginTop: 10, fontWeight: 'bold', fontSize: 18 }}>₹ {item.price}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      color: item.stock === 0 ? "red" : "green",
                      fontWeight: "bold"
                    }}
                  >
                    {item.stock === 0 ? "Out of Stock" : "In Stock"}
                  </Text>
                  <TouchableOpacity onPress={() => {
                    const parentNavigation = navigation.getParent();
                    if (parentNavigation) {
                      parentNavigation.navigate('Description', { books: item, buyerId: buyerId });
                    } else {
                      navigation.navigate('Description', { books: item, buyerId: buyerId });
                    }
                  }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: 'blue', marginLeft: 180 }}>View</Text>
                  </TouchableOpacity>
                </View>
              </View>

            </View>
          )}
        />
        </View>
              )}
        
      </View>
    </View>
  )
}

export default BuyerBookScreen;

const styles = StyleSheet.create({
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
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 20,
    width:'100%'
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
    resizeMode: 'contain',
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
});