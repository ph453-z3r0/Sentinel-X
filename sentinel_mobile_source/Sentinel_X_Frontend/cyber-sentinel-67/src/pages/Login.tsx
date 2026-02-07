
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Lock, User } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { auth } from "@/services/api";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toast } = useToast();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = await auth.login(email, password);
            localStorage.setItem("token", data.access_token);
            toast({
                title: "Login Successful",
                description: "Welcome to Sentinel X.",
            });
            navigate("/");
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Login Failed",
                description: "Please check your email and password.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageContainer title="Analyst Access" subtitle="Secure Login">
            <div className="flex items-center justify-center py-12">
                <Card className="w-full max-w-md border shadow-sm bg-card">
                    <CardHeader className="space-y-1 text-center">
                        <CardTitle className="text-2xl font-bold tracking-tight">Sentinel X</CardTitle>
                        <CardDescription>Enter credentials to access intelligence</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                                <div className="relative">
                                    <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="email"
                                        placeholder="analyst@sentinel.com"
                                        className="pl-9"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="relative">
                                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        className="pl-9"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? "Authenticating..." : "Login"}
                            </Button>
                        </form>
                    </CardContent>
                    <div className="p-6 pt-0 flex flex-col gap-4">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-card px-2 text-muted-foreground">Or</span>
                            </div>
                        </div>
                        <Button variant="outline" className="w-full" onClick={() => navigate("/register")}>
                            Create new account
                        </Button>
                    </div>
                </Card>
            </div>
        </PageContainer>
    );
}
