import { CurrencySwap } from './components/currency-swap';

function App() {
	return (
		<div className="w-[100vw] h-[100vh] relative overflow-hidden flex flex-col justify-center items-center bg-[#0e2d59]">
			<CurrencySwap />
			<div className="absolute -left-50 -right-50 -bottom-[calc(100%*1.5)] h-[calc(100%*2)] bg-white rounded-tl-[calc(30%)] rounded-tr-[calc(30%)]"></div>
		</div>
	);
}

export default App;
