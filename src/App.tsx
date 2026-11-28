import { Contact } from './components/contact/Contact'
import { Configurator } from './components/configurator/Configurator'
import { Faq } from './components/faq/Faq'
import { Hero } from './components/home/Hero'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { Legal } from './components/legal/Legal'
import { PriceTable } from './components/pricing/PriceTable'
import { Process } from './components/process/Process'
import { Seo } from './components/seo/Seo'
import { ServiceIndex } from './components/services/ServiceIndex'
import { QuoteProvider } from './state/quote-context'

export default function App() {
  return (
    <QuoteProvider>
      <Seo />
      <a className="skip" href="#inicio">
        Saltar al contenido
      </a>
      <Header />
      <main>
        <Hero />
        <ServiceIndex />
        <PriceTable />
        <Configurator />
        <Process />
        <Faq />
        <Contact />
        <Legal />
      </main>
      <Footer />
    </QuoteProvider>
  )
}
