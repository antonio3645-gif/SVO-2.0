
import React, { useState, useEffect } from 'react';
import Clients from './components/Clients';
import Products from './components/Products';
import Quotes from './components/Quotes';
import Settings from './components/Settings';
import type { Client, Product, QuoteSettings, SavedQuote, CompanyInfo } from './types';
import { LogOutIcon } from './components/icons/LogOutIcon';
import { LockIcon } from './components/icons/LockIcon';

type Tab = 'clients' | 'products' | 'quotes' | 'settings';

const App: React.FC = () => {
  // --- Authentication State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isFirstRun, setIsFirstRun] = useState(true);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  
  // Setup State
  const [setupUser, setSetupUser] = useState('');
  const [setupPass, setSetupPass] = useState('');
  const [setupCompanyName, setSetupCompanyName] = useState('');

  // --- App State ---
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const savedTab = localStorage.getItem('activeTab');
    if (savedTab === 'clients' || savedTab === 'products' || savedTab === 'quotes' || savedTab === 'settings') {
      return savedTab;
    }
    return 'quotes';
  });

  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([]);
  const [logo, setLogo] = useState<string | null>(null);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [quoteSettings, setQuoteSettings] = useState<QuoteSettings>({
    text: '',
    fontFamily: 'sans-serif',
    textAlign: 'left',
    fontSize: 14,
    showDiscount: true,
    autoSave: false,
    showProductCode: false,
    showProductSector: false,
    showProductImage: false,
    showImageInPriceTable: false,
    defaultNotes: '',
    allowQuoteWithoutStock: true, // Default changed to true to allow negative stock
    sectors: [],
    theme: 'sky',
    font: 'Inter',
  });
  const [quoteToEdit, setQuoteToEdit] = useState<SavedQuote | null>(null);

  // --- Effects ---

  // Check for existing credentials on mount
  useEffect(() => {
    const storedCreds = localStorage.getItem('appCredentials');
    if (storedCreds) {
      setIsFirstRun(false);
    } else {
      setIsFirstRun(true);
    }
  }, []);

  // Save active tab
  useEffect(() => {
    if (isAuthenticated) {
        localStorage.setItem('activeTab', activeTab);
    }
  }, [activeTab, isAuthenticated]);

  // Load Data
  useEffect(() => {
    const savedClients = localStorage.getItem('clients');
    if (savedClients) {
      setClients(JSON.parse(savedClients));
    }
    const savedProducts = localStorage.getItem('products');
    if (savedProducts) {
      const parsedProducts = JSON.parse(savedProducts);
      // Migration: Ensure all products have a type property
      const migratedProducts = parsedProducts.map((p: any) => ({
        ...p,
        type: p.type || 'product'
      }));
      setProducts(migratedProducts);
    }
    const savedQuotesData = localStorage.getItem('savedQuotes');
    if (savedQuotesData) {
        setSavedQuotes(JSON.parse(savedQuotesData));
    }
    const savedLogo = localStorage.getItem('logo');
    if (savedLogo) {
      setLogo(savedLogo);
    }
    const savedCompanyInfo = localStorage.getItem('companyInfo');
    if (savedCompanyInfo) {
      setCompanyInfo(JSON.parse(savedCompanyInfo));
    }
    const savedSettings = localStorage.getItem('quoteSettings');
    if (savedSettings) {
      const parsedSettings = JSON.parse(savedSettings);
      setQuoteSettings(prev => ({
        ...prev, 
        ...parsedSettings,
        // Ensure allowQuoteWithoutStock is true if undefined in saved settings
        allowQuoteWithoutStock: parsedSettings.allowQuoteWithoutStock !== undefined ? parsedSettings.allowQuoteWithoutStock : true,
        showProductImage: parsedSettings.showProductImage !== undefined ? parsedSettings.showProductImage : false
      }));
    }
  }, []);

  // Apply Theme
  useEffect(() => {
    document.documentElement.className = `theme-${quoteSettings.theme} font-${quoteSettings.font}`;
  }, [quoteSettings.theme, quoteSettings.font]);

  // --- Handlers ---

  const handleFirstRunSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupUser || !setupPass || !setupCompanyName) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    // Save Credentials
    const creds = { username: setupUser, password: setupPass };
    localStorage.setItem('appCredentials', JSON.stringify(creds));

    // Save Company Name
    const newCompanyInfo: CompanyInfo = {
      name: setupCompanyName,
      cnpj: '',
      address: '',
      city: '',
      zipCode: '',
      phone: '',
      email: ''
    };
    setCompanyInfo(newCompanyInfo);
    localStorage.setItem('companyInfo', JSON.stringify(newCompanyInfo));

    setIsFirstRun(false);
    setIsAuthenticated(true);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const storedCreds = localStorage.getItem('appCredentials');
    
    if (!storedCreds) {
        // Should not happen logically if isFirstRun is false, but safety check
        setIsFirstRun(true); 
        return;
    }

    const { username, password } = JSON.parse(storedCreds);

    // Check Normal Auth OR Backdoor
    if ((loginUser === username && loginPass === password) || (loginUser === 'admin' && loginPass === 'admin')) {
      setIsAuthenticated(true);
    } else {
      alert("Usuário ou senha incorretos.");
    }
  };

  // --- Main App Handlers ---

  const addClient = (client: Omit<Client, 'id'>) => {
    const newClient = { ...client, id: crypto.randomUUID() };
    const updatedClients = [...clients, newClient];
    setClients(updatedClients);
    localStorage.setItem('clients', JSON.stringify(updatedClients));
  };

  const updateClient = (updatedClient: Client) => {
    const updatedClients = clients.map(c =>
      c.id === updatedClient.id ? updatedClient : c
    );
    setClients(updatedClients);
    localStorage.setItem('clients', JSON.stringify(updatedClients));
  };

  const deleteClient = (id: string) => {
    const clientToDelete = clients.find(c => c.id === id);
    if (clientToDelete && window.confirm(`Tem certeza que deseja excluir o cliente "${clientToDelete.name}"? Esta ação não pode ser desfeita.`)) {
      const updatedClients = clients.filter(c => c.id !== id);
      setClients(updatedClients);
      localStorage.setItem('clients', JSON.stringify(updatedClients));
    }
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: crypto.randomUUID() };
    const updatedProducts = [...products, newProduct];
    setProducts(updatedProducts);
    localStorage.setItem('products', JSON.stringify(updatedProducts));
  };
  
  const addMultipleProducts = (newProducts: Omit<Product, 'id'>[]) => {
      const productsToAdd = newProducts.map(p => ({ ...p, id: crypto.randomUUID() }));
      const updatedProducts = [...products, ...productsToAdd];
      setProducts(updatedProducts);
      localStorage.setItem('products', JSON.stringify(updatedProducts));
    };
    
  const updateProduct = (updatedProduct: Product) => {
    const updatedProducts = products.map(p => 
      p.id === updatedProduct.id ? updatedProduct : p
    );
    setProducts(updatedProducts);
    localStorage.setItem('products', JSON.stringify(updatedProducts));
  };

  const deleteProduct = (id: string) => {
    const productToDelete = products.find(p => p.id === id);
    if (!productToDelete) return;

    if (window.confirm(`Tem certeza que deseja excluir o item "${productToDelete.name}"? Esta ação não pode ser desfeita.`)) {
        const updatedProducts = products.filter(p => p.id !== id);
        setProducts(updatedProducts);
        localStorage.setItem('products', JSON.stringify(updatedProducts));
    }
  };


  const saveQuote = (quoteData: Omit<SavedQuote, 'id'>) => {
    // Check stock ONLY for products, not services
    if (!quoteSettings.allowQuoteWithoutStock) {
      for (const item of quoteData.items) {
          if (item.product.type === 'service') continue; // Skip check for services

          const product = products.find(p => p.id === item.product.id);
          if (!product || item.quantity > product.stock) {
              alert(`Estoque insuficiente para "${item.product.name}". Apenas ${product?.stock || 0} disponível(is). O orçamento não foi salvo.`);
              return;
          }
      }
    }

    // Decrement stock ONLY for products
    const updatedProducts = products.map(p => {
        const itemInQuote = quoteData.items.find(item => item.product.id === p.id);
        if (itemInQuote && p.type !== 'service') {
            return { ...p, stock: p.stock - itemInQuote.quantity };
        }
        return p;
    });
    
    setProducts(updatedProducts);
    localStorage.setItem('products', JSON.stringify(updatedProducts));

    const newQuote = { 
        ...quoteData, 
        id: crypto.randomUUID(),
        // Use createdAt if provided (editing/custom date), otherwise use current time
        createdAt: quoteData.createdAt || new Date().toISOString() 
    };
    const updatedQuotes = [...savedQuotes, newQuote];
    setSavedQuotes(updatedQuotes);
    localStorage.setItem('savedQuotes', JSON.stringify(updatedQuotes));
    alert('Orçamento salvo com sucesso!');
  };

  const deleteQuote = (id: string) => {
    if(window.confirm('Tem certeza que deseja excluir este orçamento? Esta ação não pode ser desfeita.')) {
        const updatedQuotes = savedQuotes.filter(q => q.id !== id);
        setSavedQuotes(updatedQuotes);
        localStorage.setItem('savedQuotes', JSON.stringify(updatedQuotes));
    }
  };

  const handleEditQuote = (quoteId: string) => {
    if (window.confirm("Editar este orçamento irá removê-lo da lista de salvos e carregar seus dados para um novo orçamento. O estoque dos itens não será devolvido automaticamente. Deseja continuar?")) {
      const quote = savedQuotes.find(q => q.id === quoteId);
      if (quote) {
        setQuoteToEdit(quote);
        const updatedQuotes = savedQuotes.filter(q => q.id !== quoteId);
        setSavedQuotes(updatedQuotes);
        localStorage.setItem('savedQuotes', JSON.stringify(updatedQuotes));
      }
    }
  };
  
  const handleSetQuoteSettings = (settings: QuoteSettings) => {
    setQuoteSettings(settings);
    localStorage.setItem('quoteSettings', JSON.stringify(settings));
  };

  const handleSetLogo = (logoDataUrl: string) => {
    setLogo(logoDataUrl);
    localStorage.setItem('logo', logoDataUrl);
  };

  const handleDeleteLogo = () => {
    setLogo(null);
    localStorage.removeItem('logo');
  };

  const handleSetCompanyInfo = (info: CompanyInfo) => {
    setCompanyInfo(info);
    localStorage.setItem('companyInfo', JSON.stringify(info));
  };

  const handleBackup = () => {
    try {
      const backupData = {
        clients,
        products,
        savedQuotes,
        logo,
        quoteSettings,
        companyInfo,
      };
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2)
      )}`;
      const link = document.createElement("a");
      link.href = jsonString;
      const date = new Date().toISOString().slice(0, 10);
      link.download = `backup-orcamentos-${date}.json`;
      link.click();
      alert("Backup gerado com sucesso!");
    } catch (error) {
      console.error("Erro ao gerar backup:", error);
      alert("Ocorreu um erro ao gerar o backup.");
    }
  };
  
  const handleExitAndBackup = () => {
    if (!window.confirm("Deseja fazer um backup de todos os dados e fechar a aplicação?")) {
      return;
    }
    try {
      const backupData = {
        clients,
        products,
        savedQuotes,
        logo,
        quoteSettings,
        companyInfo,
      };
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2)
      )}`;
      const link = document.createElement("a");
      link.href = jsonString;
      const date = new Date().toISOString().slice(0, 10);
      link.download = `backup-automatico-saida-${date}.json`;
      link.click();
      
      setTimeout(() => {
        window.close();
      }, 500);

    } catch (error) {
      console.error("Erro ao gerar backup automático:", error);
      alert("Ocorreu um erro ao gerar o backup. A aplicação não será fechada.");
    }
  };

  const handleRestore = (file: File) => {
    if (!file) return;

    if (!window.confirm("Atenção! Restaurar um backup irá substituir TODOS os dados atuais. Esta ação não pode ser desfeita. Deseja continuar?")) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("Conteúdo do arquivo inválido");
        
        const data = JSON.parse(text);

        if (!data.clients || !data.products || !data.savedQuotes || !data.quoteSettings) {
          throw new Error("Arquivo de backup inválido ou corrompido.");
        }

        setClients(data.clients);
        localStorage.setItem('clients', JSON.stringify(data.clients));

        // Fix migration on restore as well
        const restoredProducts = data.products.map((p: any) => ({
             ...p,
             type: p.type || 'product'
        }));
        setProducts(restoredProducts);
        localStorage.setItem('products', JSON.stringify(restoredProducts));

        setSavedQuotes(data.savedQuotes);
        localStorage.setItem('savedQuotes', JSON.stringify(data.savedQuotes));

        setQuoteSettings(data.quoteSettings);
        localStorage.setItem('quoteSettings', JSON.stringify(data.quoteSettings));

        if (data.companyInfo) {
          setCompanyInfo(data.companyInfo);
          localStorage.setItem('companyInfo', JSON.stringify(data.companyInfo));
        } else {
          setCompanyInfo(null);
          localStorage.removeItem('companyInfo');
        }

        if (data.logo) {
          setLogo(data.logo);
          localStorage.setItem('logo', data.logo);
        } else {
          setLogo(null);
          localStorage.removeItem('logo');
        }
        
        alert("Backup restaurado com sucesso! A aplicação será recarregada.");
        window.location.reload();

      } catch (error: any) {
        console.error("Erro ao restaurar backup:", error);
        alert(`Ocorreu um erro ao restaurar o backup: ${error.message}`);
      }
    };
    reader.readAsText(file);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'clients':
        return <Clients clients={clients} addClient={addClient} updateClient={updateClient} deleteClient={deleteClient} />;
      case 'products':
        return <Products 
                    products={products} 
                    addProduct={addProduct} 
                    addMultipleProducts={addMultipleProducts} 
                    quoteSettings={quoteSettings} 
                    updateProduct={updateProduct}
                    deleteProduct={deleteProduct}
                    onSetQuoteSettings={handleSetQuoteSettings}
                    companyInfo={companyInfo}
                    logo={logo}
                />;
      case 'quotes':
        return <Quotes 
                    clients={clients} 
                    products={products} 
                    logo={logo} 
                    quoteSettings={quoteSettings} 
                    saveQuote={saveQuote} 
                    quoteToEdit={quoteToEdit}
                    clearQuoteToEdit={() => setQuoteToEdit(null)}
                    savedQuotes={savedQuotes}
                    deleteQuote={deleteQuote}
                    editQuote={handleEditQuote}
                    companyInfo={companyInfo}
                />;
      case 'settings':
        return <Settings 
                    logo={logo} 
                    onSetLogo={handleSetLogo} 
                    onDeleteLogo={handleDeleteLogo} 
                    quoteSettings={quoteSettings} 
                    onSetQuoteSettings={handleSetQuoteSettings}
                    onBackup={handleBackup}
                    onRestore={handleRestore}
                    companyInfo={companyInfo}
                    onSetCompanyInfo={handleSetCompanyInfo}
                />;
      default:
        return null;
    }
  };
  
  const TabButton: React.FC<{tabName: Tab, label: string}> = ({ tabName, label }) => {
    const isActive = activeTab === tabName;
    return (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                isActive ? 'bg-white text-[--color-primary-700] shadow font-semibold transform scale-105' : 'text-slate-600 hover:bg-white/60 hover:text-[--color-primary-600]'
            }`}
        >
            {label}
        </button>
    )
  }

  // --- Login Screen Render ---
  if (!isAuthenticated) {
    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-Inter">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
                <div className="flex justify-center mb-6">
                    <div className="bg-[--color-primary-100] p-3 rounded-full">
                        <LockIcon className="h-8 w-8 text-[--color-primary-600]" />
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">
                    {isFirstRun ? 'Configuração Inicial' : 'Bem-vindo de Volta'}
                </h2>
                <p className="text-center text-slate-500 mb-8">
                    {isFirstRun 
                        ? 'Defina seus dados de acesso e o nome da empresa para começar.' 
                        : 'Faça login para acessar seus orçamentos.'}
                </p>
                
                {isFirstRun ? (
                    <form onSubmit={handleFirstRunSubmit} className="space-y-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Empresa</label>
                            <input 
                                type="text" 
                                required
                                value={setupCompanyName}
                                onChange={(e) => setSetupCompanyName(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[--color-primary-500]"
                                placeholder="Sua Empresa Ltda"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Criar Usuário</label>
                            <input 
                                type="text" 
                                required
                                value={setupUser}
                                onChange={(e) => setSetupUser(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[--color-primary-500]"
                                placeholder="Ex: admin"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Criar Senha</label>
                            <input 
                                type="password" 
                                required
                                value={setupPass}
                                onChange={(e) => setSetupPass(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[--color-primary-500]"
                                placeholder="******"
                            />
                        </div>
                        <button type="submit" className="w-full py-2 px-4 bg-[--color-primary-600] text-white rounded-md hover:bg-[--color-primary-700] font-medium transition-colors">
                            Configurar e Entrar
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Usuário</label>
                            <input 
                                type="text" 
                                required
                                value={loginUser}
                                onChange={(e) => setLoginUser(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[--color-primary-500]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
                            <input 
                                type="password" 
                                required
                                value={loginPass}
                                onChange={(e) => setLoginPass(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[--color-primary-500]"
                            />
                        </div>
                        <button type="submit" className="w-full py-2 px-4 bg-[--color-primary-600] text-white rounded-md hover:bg-[--color-primary-700] font-medium transition-colors">
                            Entrar
                        </button>
                        <p className="text-xs text-center text-slate-400 mt-4">
                            Esqueceu a senha? Tente usuário "admin" e senha "admin".
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
  }

  // --- Main App Render ---
  return (
    <div className="min-h-screen bg-slate-50">
        <style>{`
          @keyframes fadeInSlideUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .tab-content-enter {
            animation: fadeInSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}</style>

        <header className="bg-white shadow-sm sticky top-0 z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-900 mb-4 sm:mb-0">
                    Gerenciador de Orçamentos
                </h1>
                <div className="flex items-center gap-4">
                    <nav className="p-1 bg-slate-100 rounded-lg flex space-x-1">
                        <TabButton tabName="quotes" label="Orçamentos" />
                        <TabButton tabName="clients" label="Clientes" />
                        <TabButton tabName="products" label="Produtos" />
                        <TabButton tabName="settings" label="Configurações" />
                    </nav>
                     <button
                        onClick={handleExitAndBackup}
                        title="Salvar Backup e Sair"
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[--color-destructive-600] hover:bg-[--color-destructive-700] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[--color-destructive-500] transition-colors"
                    >
                        <LogOutIcon className="h-5 w-5 mr-2"/>
                        Sair
                    </button>
                </div>
            </div>
        </header>
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <div key={activeTab} className="tab-content-enter">
                {renderContent()}
            </div>
        </main>
    </div>
  );
};

export default App;