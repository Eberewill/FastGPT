import { ChakraProvider, ColorModeScript, extendTheme } from '@chakra-ui/react';
import { theme } from '@fastgpt/web/styles/theme';
import { useSystemStore } from '@/web/common/system/useSystemStore';
import { createPrimaryColorScale } from '@/web/common/system/presentation';
import { Router } from 'next/router';
import { type ReactNode, useMemo } from 'react';
import NProgress from 'nprogress'; //nprogress module

import 'nprogress/nprogress.css';

Router.events.on('routeChangeStart', () => NProgress.start());
Router.events.on('routeChangeComplete', () => NProgress.done());
Router.events.on('routeChangeError', () => NProgress.done());

export const ChakraUIContext = ({ children }: { children: ReactNode }) => {
  const primaryColor = useSystemStore((state) => state.feConfigs.presentation?.primaryColor);
  const presentationTheme = useMemo(() => {
    const primary = createPrimaryColorScale(primaryColor);
    return primary ? extendTheme(theme, { colors: { primary } }) : theme;
  }, [primaryColor]);

  return (
    <ChakraProvider theme={presentationTheme}>
      <ColorModeScript initialColorMode={presentationTheme.config.initialColorMode} />
      {children}
    </ChakraProvider>
  );
};

export default ChakraUIContext;
