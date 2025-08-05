import React from 'react';
  import URLShortener from './URLShortener';
  import { CssBaseline, Container } from '@mui/material';

  function App() {
    return (
      <div>
        <CssBaseline />
        <Container maxWidth="md">
          <URLShortener />
        </Container>
      </div>
    );
  }

  export default App;