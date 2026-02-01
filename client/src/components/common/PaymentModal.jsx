import React, { useState } from 'react';

const PaymentModal = ({ course, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });

    const handleChange = (e) => {
        setCardDetails({ ...cardDetails, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);

        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            onSuccess({
                status: 'success',
                transactionId: 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                method: 'Credit Card'
            });
        }, 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
                <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 text-white flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold">Secure Payment</h3>
                        <p className="text-xs opacity-70">Encrypted via MockGateway</p>
                    </div>
                    <button onClick={onClose} className="text-white hover:text-red-400 transition-colors">✕</button>
                </div>

                <div className="p-6">
                    <div className="mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100 flex justify-between items-center mb-6">
                        <div>
                            <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">Total Amount</p>
                            <p className="text-2xl font-bold text-gray-900">₹{course.price}</p>
                        </div>
                        <span className="text-2xl">💳</span>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Card Holder Name</label>
                            <input
                                required
                                name="name"
                                type="text"
                                placeholder="John Doe"
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Card Number</label>
                            <input
                                required
                                name="number"
                                type="text"
                                placeholder="0000 0000 0000 0000"
                                maxLength="19"
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Expiry</label>
                                <input
                                    required
                                    name="expiry"
                                    type="text"
                                    placeholder="MM/YY"
                                    maxLength="5"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="w-1/3">
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">CVV</label>
                                <input
                                    required
                                    name="cvv"
                                    type="password"
                                    placeholder="123"
                                    maxLength="3"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3.5 rounded-xl font-bold shadow-lg text-white transition-all transform hover:scale-[1.02] active:scale-95 ${loading ? 'bg-gray-400 cursor-wait' : 'bg-green-600 hover:bg-green-700 hover:shadow-green-500/30'}`}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing Payment...
                                </span>
                            ) : (
                                `Pay ₹${course.price}`
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
