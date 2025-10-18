import { View, Text, StyleSheet, Image, TextInput, Button, TouchableOpacity, Alert } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import FontAwesome from '@react-native-vector-icons/fontawesome'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'

type SellerScreenProps = {
  navigation: NativeStackNavigationProp<any>;
};

const SellerScreen = ({ navigation }: SellerScreenProps) => {

    const [name, setName] = useState("");
    const [roleName, setroleName] = useState("");

    const addUser = async () => {
        if (name.length === 0 || roleName.length === 0) {
            Alert.alert("Please enter all the fields");
            return false;
        }

        try {
            const response = await fetch("https://bookmarket-backend.vercel.app/users", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name: name, role: roleName })
            });

            const result = await response.json();

              if (result.id) {
             await AsyncStorage.setItem("id", result.id.toString());
             await AsyncStorage.setItem("sellerName", name);
             await AsyncStorage.setItem("isLoggedIn",JSON.stringify(true));
            
            }

            Alert.alert("Seller Added", JSON.stringify(result.name))
            return true;
        } catch (error) {
            Alert.alert("Error");
            return false;
        }
    }

    const handleContinue = async () => {
        const success = await addUser();

        if (success) {
            await AsyncStorage.setItem("alreadyLAunched","true");
            navigation.replace("Home");
        }
    }
    

    return (
        <SafeAreaView style={{ flex: 1 }}>

            <View style={styles.container}>
                <Image style={styles.image} source={{ uri: "https://images.icon-icons.com/504/PNG/512/child-reading-book_icon-icons.com_49243.png" }} />
                <Text style={styles.text}>Welcome to BookMarket</Text>
                <Text style={styles.text2}>Your one-stop marketplace for books</Text>

                <View style={styles.cardcontainer}>
                    <Text style={{ fontSize: 18, fontWeight: "semibold" }}>Let's get you started</Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20, marginRight: 70 }}>
                        <FontAwesome name="user" size={20} color="blue" />
                        <Text style={{ marginLeft: 10, fontWeight: "500" }}>Your Name</Text>
                    </View>

                    <TextInput
                        value={name}
                        onChangeText={setName}
                        placeholder="Enter your name"
                        style={styles.textinput}
                    />

                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20,marginRight:30}}>
                        <FontAwesome name="shopping-bag" size={18} color="blue" />
                        <Text style={{ marginLeft: 10, fontWeight: "500" }}>Your Role (seller)</Text>
                    </View>

                    <TextInput
                        value={roleName}
                        onChangeText={setroleName}
                        placeholder="Enter seller"
                        style={styles.textinput}
                    />
                </View>
                <TouchableOpacity onPress={handleContinue}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'blue', padding: 12, borderRadius: 8, marginTop: 20 }}>
                        <Text style={{ fontSize: 18, marginRight: 10, color: 'white' }}>Continue to BookMarket</Text>
                        <FontAwesome name="arrow-right" size={18} color="white" />
                    </View>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}

export default SellerScreen;

const styles = StyleSheet.create({
    container: {
        flex:1,
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#dff9fb',
    },
    text: {
        fontSize: 24,
        fontWeight: 'bold'
    },
    image: {
        width: 200,
        height: 200,
        marginBottom: 30
    },
    text2: {
        fontSize: 14,
        color: 'gray',
        marginTop: 10,
        fontWeight: '500',
        marginBottom:30
    },
    cardcontainer: {
        backgroundColor: 'white',
        borderRadius: 8,
        elevation: 2,
        shadowColor: 'black',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        marginVertical: 8,
        marginHorizontal: 16,
        padding: 16,
        alignItems: 'center',
        width: '100%'
    },
    textinput: {
        borderWidth: 1,
        borderColor: 'gray',
        borderRadius: 4,
        marginTop: 10,
        padding: 10,
        width: '50%'
    }
})