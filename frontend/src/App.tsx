<<<<<<< HEAD
import { AppRouter } from '../src/app/router';
import { ThemeProvider } from "@/components/shared/theme-provider";

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <AppRouter />
    </ThemeProvider>
  )
=======
import { AppRouter } from './app/router';
import { ThemeProvider } from "@/components/shared/theme-provider";

export default function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <AppRouter />
    </ThemeProvider>
  )
>>>>>>> feat/fase-1-aprendizagem
}