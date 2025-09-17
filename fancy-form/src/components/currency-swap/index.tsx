import { Button, Col, Form, FormProps, InputNumber, notification, Row, Select, Space } from 'antd';
import { FC, useState } from 'react';
import SVG from 'react-inlinesvg';
import { usePricesQuery } from '../../hooks/usePricesQuery';
import { useSwapCalculator } from '../../hooks/useSwapCalculator';
import { getCurrencyIconPath } from '../../utils/currency';
import ExchangeIcon from '../../assets/exchange.svg';

type FieldType = {
	amount: number;
	from: string;
	to: string;
};

export const CurrencySwap: FC = () => {
	const { data: prices = [] } = usePricesQuery();
	const [form] = Form.useForm();

	const { getRate, getAmountOut, format, getUpdatedCurrentTime } = useSwapCalculator(prices);
	const [amountOut, setAmountOut] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const options = prices.map(({ currency }) => {
		return {
			label: (
				<Space>
					<SVG src={getCurrencyIconPath(currency)} width={20} height={20} title={currency} />
					<span>{currency}</span>
				</Space>
			),
			value: currency,
		};
	});

	const amount = Form.useWatch('amount', form);
	const fromCurrency = Form.useWatch('from', form);
	const toCurrency = Form.useWatch('to', form);

	const rate = getRate(fromCurrency, toCurrency);

	const onFinish: FormProps<FieldType>['onFinish'] = async ({ amount, from, to }) => {
		try {
			setIsSubmitting(true);
			const result = await getAmountOut(amount, from, to);
			setAmountOut(result);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleOnChangeAmount = () => {
		setAmountOut(null);
	};

	const handleExchangeClick = () => {
		const from = form.getFieldValue('from');
		const to = form.getFieldValue('to');
		form.setFieldsValue({ from: to, to: from });
	};

	return (
		<section className="w-full px-4 sm:px-6">
			<div className="mx-auto w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl">
				<div className="relative z-10 rounded-2xl md:rounded-3xl bg-white shadow-2xl p-6 md:p-10">
					<header className="text-center mb-5">
						<h1 className="text-3xl md:text-5xl mb-3 font-medium">Convert Token</h1>
						<h2 className="text-xl font-light">Get live exchange rates instantly</h2>
					</header>
					<Form onFinish={onFinish} layout="vertical" form={form} initialValues={{ amount: 1, from: 'BLUR', to: 'USD' }}>
						<Row gutter={[8, 10]}>
							<Col xs={24} md={24}>
								<Form.Item label="Amount" name="amount" rules={[{ required: true, message: 'Please enter a valid amount' }]}>
									<InputNumber style={{ width: '100%' }} onChange={handleOnChangeAmount} />
								</Form.Item>
							</Col>
							<Col xs={24} md={11}>
								<Form.Item label="From" name="from">
									<Select showSearch options={options} filterOption={(input, option) => (option?.value ?? '').toLowerCase().includes(input.toLowerCase())} />
								</Form.Item>
							</Col>
							<Col xs={24} md={2} className="!flex justify-center items-center">
								<Button color="default" variant="filled" onClick={handleExchangeClick} size="small" shape="circle" icon={<SVG src={ExchangeIcon} title={fromCurrency} />} />
							</Col>
							<Col xs={24} md={11}>
								<Form.Item label="To" name="to">
									<Select showSearch filterOption={(input, option) => (option?.value ?? '').toLowerCase().includes(input.toLowerCase())} options={options} />
								</Form.Item>
							</Col>

							{amount && amountOut && (
								<Col xs={24} md={24} className="text-center">
									<div className="text-gray-700 text-4xl font-bold">{`= ${format(amountOut)} ${toCurrency}`}</div>
									<div className="text-gray-500 text-xl my-1">{`Rate: 1 ${fromCurrency} ≈ ${format(rate)} ${toCurrency}`}</div>
									<div className="text-sm text-gray-500 mb-1">{`*Last updated ${getUpdatedCurrentTime(fromCurrency)}`}</div>
								</Col>
							)}
							<Col xs={24} md={24}>
								<Button loading={isSubmitting} block type="primary" htmlType="submit">
									CONVERT
								</Button>
							</Col>
						</Row>
					</Form>
				</div>
			</div>
		</section>
	);
};
