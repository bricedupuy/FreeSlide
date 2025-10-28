
import React, { useEffect } from 'react';

interface GoogleFontLoaderProps {
  fonts: string[];
}

const GoogleFontLoader: React.FC<GoogleFontLoaderProps> = ({ fonts }) => {
  useEffect(() => {
    if (fonts.length === 0) {
      return;
    }

    const fontFamilies = fonts.map(font => font.replace(/ /g, '+')).join('|');
    const fontUrl = `https://fonts.googleapis.com/css?family=${fontFamilies}&display=swap`;
    const linkId = 'google-fonts-stylesheet';

    // Check if the link already exists
    let linkElement = document.getElementById(linkId) as HTMLLinkElement;
    
    if (linkElement) {
        // Update href if it has changed
        if (linkElement.href !== fontUrl) {
            linkElement.href = fontUrl;
        }
    } else {
        // Create the link element if it doesn't exist
        linkElement = document.createElement('link');
        linkElement.id = linkId;
        linkElement.rel = 'stylesheet';
        linkElement.href = fontUrl;
        document.head.appendChild(linkElement);
    }

  }, [fonts]);

  return null; // This component doesn't render anything
};

export default GoogleFontLoader;
