import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { updateProfile } from '../../services/student.service';

const ProfileSettings = () => {
    const { user, setUser } = useContext(AuthContext); // Access user from context

    // State for form fields
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [bio, setBio] = useState("");
    const [linkedin, setLinkedin] = useState("");
    const [website, setWebsite] = useState("");
    const [preferredLanguage, setPreferredLanguage] = useState("en");

    // Update form when user context loads
    React.useEffect(() => {
        if (user) {
            setName(user.name || "");
            setPhone(user.phone || "");
            setBio(user.bio || "");
            setLinkedin(user.linkedin || "");
            setWebsite(user.website || "");
            setPreferredLanguage(user.preferredLanguage || "en");
        }
    }, [user]);

    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        try {
            const data = await updateProfile({ name, phone, bio, linkedin, website, preferredLanguage });
            alert("Profile updated successfully!");

            // Update local context
            if (setUser && data.user) {
                setUser(prev => ({ ...prev, ...data.user }));
            }
        } catch (error) {
            alert(error.response?.data?.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Sidebar / Photo placeholder */}
                <Card className="md:col-span-1 text-center !p-6">
                    <div className="w-24 h-24 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 border-4 border-white shadow-lg">
                        {name.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="font-bold text-lg text-gray-900">{name}</h2>
                    <p className="text-gray-500 text-sm mb-4">{user?.email}</p>
                    <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold uppercase tracking-wide mb-4">
                        {user?.role}
                    </span>

                    {/* Badges Section Removed */}
                </Card>

                {/* Edit Form */}
                <Card className="md:col-span-2 !p-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Personal Information</h3>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                            <input
                                type="email"
                                value={user?.email || ""}
                                disabled
                                className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-400 mt-1">Email cannot be changed.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                placeholder="+1 234 567 890"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Bio</label>
                            <textarea
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-primary-500 transition-all min-h-[100px]"
                                placeholder="Tell us a bit about yourself..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Preferred Language (for Translations)</label>
                            <select
                                value={preferredLanguage}
                                onChange={(e) => setPreferredLanguage(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-primary-500 transition-all bg-white"
                            >
                                <option value="en">English (Default)</option>
                                <option value="ta">Tamil (தமிழ்)</option>
                                <option value="hi">Hindi (हिंदी)</option>
                                <option value="es">Spanish (Español)</option>
                                <option value="fr">French (Français)</option>
                                <option value="de">German (Deutsch)</option>
                                <option value="zh">Chinese (中文)</option>
                            </select>
                            <p className="text-xs text-gray-400 mt-1">Chat Assistant will provide translations in this language.</p>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mt-6 mb-4 border-b pb-2">Social Links</h3>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">LinkedIn</label>
                                <input
                                    type="url"
                                    value={linkedin}
                                    onChange={(e) => setLinkedin(e.target.value)}
                                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                    placeholder="https://linkedin.com/in/..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Website</label>
                                <input
                                    type="url"
                                    value={website}
                                    onChange={(e) => setWebsite(e.target.value)}
                                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                    placeholder="https://yourwebsite.com"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button className="!w-auto" disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default ProfileSettings;
