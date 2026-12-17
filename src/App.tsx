import React from 'react';
import './App.css';
import AppRouter from './Router';
import { ChakraProvider } from '@chakra-ui/react';
import { Theme } from '@radix-ui/themes';
import { HelmetProvider } from 'react-helmet-async';

function App() {
  return (
    <HelmetProvider>
      <ChakraProvider>
        <Theme accentColor="tomato">
          <AppRouter />
        </Theme>
      </ChakraProvider>
    </HelmetProvider>
  );
}

export default App;
