import {StatusBar} from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import WelcomeScreen from './components/WelcomeScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import SellerScreen from './components/SellerScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from './components/HomeScreen';
import CartScreen from './components/CartScreen';
import DescriptionScreen from './components/DescriptionScreen';


const Stack = createNativeStackNavigator();

const App = () => {

  const isDarkMode = false;

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  async function getData() {
    const data = await AsyncStorage.getItem("isLoggedIn");
    setIsLoggedIn(data === "true");
  }

  useEffect(() => {
    getData();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        {isLoggedIn ? <AfterLogin /> : <BeforeLogin />}
      </NavigationContainer>
    </SafeAreaProvider>
  )
}

export default App

function BeforeLogin() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Seller" component={SellerScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  )
}

function AfterLogin() {
  return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name='Description' component={DescriptionScreen} options={{ headerShown: true }} />
        <Stack.Screen name='My Cart' component={CartScreen} options={{ headerShown: true }} />
      </Stack.Navigator>

  )
}
