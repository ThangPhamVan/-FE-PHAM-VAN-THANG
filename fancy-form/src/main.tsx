import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { ConfigProvider } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<ConfigProvider
				componentSize="large"
				theme={{
					token: {
						colorTextLabel: '#333',
						fontSize: 16,
						controlHeight: 55,
						borderRadius: 10,
						colorPrimary: '#0e2d59',
					},
				}}>
				<App />
			</ConfigProvider>
		</QueryClientProvider>
	</StrictMode>
);
