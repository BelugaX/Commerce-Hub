import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Package } from "lucide-react";

// Schemas
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function Auth() {
  const { login, register } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("login");

  // Login Form
  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
  });

  // Register Form
  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "customer" as const,
    }
  });

  const onLogin = async (data: z.infer<typeof loginSchema>) => {
    try {
      await login(data);
      toast({ title: "Welcome back!" });
      setLocation("/");
    } catch (error: any) {
      toast({ 
        title: "Login Failed", 
        description: error.message, 
        variant: "destructive" 
      });
    }
  };

  const onRegister = async (data: z.infer<typeof registerSchema>) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, ...userData } = data;
      await register(userData);
      toast({ title: "Account created successfully!" });
      setLocation("/");
    } catch (error: any) {
      toast({ 
        title: "Registration Failed", 
        description: error.message, 
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="mb-8 flex items-center gap-2 text-primary">
        <Package className="h-10 w-10" />
        <span className="text-3xl font-display font-bold">MarketPlus</span>
      </div>

      <Card className="w-full max-w-md shadow-lg border-none">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-between">
               <CardTitle className="text-2xl font-bold">
                 {activeTab === "login" ? "Sign in" : "Create account"}
               </CardTitle>
            </div>
            <CardDescription>
              Enter your email below to access your account
            </CardDescription>
          </CardHeader>
          
          <div className="px-6">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>
          </div>

          <CardContent className="space-y-4">
            <TabsContent value="login">
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                <div className="space-y-2">
                  <Input 
                    placeholder="Username" 
                    {...loginForm.register("username")} 
                    className="h-11"
                  />
                  {loginForm.formState.errors.username && (
                    <p className="text-xs text-red-500">{loginForm.formState.errors.username.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Input 
                    type="password" 
                    placeholder="Password" 
                    {...loginForm.register("password")}
                    className="h-11"
                  />
                  {loginForm.formState.errors.password && (
                    <p className="text-xs text-red-500">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-11 text-base bg-secondary hover:bg-secondary/90 text-secondary-foreground" 
                  disabled={loginForm.formState.isSubmitting}
                >
                  {loginForm.formState.isSubmitting ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Input placeholder="Full Name" {...registerForm.register("name")} />
                    {registerForm.formState.errors.name && (
                      <p className="text-xs text-red-500">{registerForm.formState.errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Input placeholder="Username" {...registerForm.register("username")} />
                    {registerForm.formState.errors.username && (
                      <p className="text-xs text-red-500">{registerForm.formState.errors.username.message}</p>
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Input type="email" placeholder="Email" {...registerForm.register("email")} />
                  {registerForm.formState.errors.email && (
                    <p className="text-xs text-red-500">{registerForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Input type="password" placeholder="Password" {...registerForm.register("password")} />
                  {registerForm.formState.errors.password && (
                    <p className="text-xs text-red-500">{registerForm.formState.errors.password.message}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Input type="password" placeholder="Confirm Password" {...registerForm.register("confirmPassword")} />
                  {registerForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-red-500">{registerForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-11 text-base bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  disabled={registerForm.formState.isSubmitting}
                >
                  {registerForm.formState.isSubmitting ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </CardContent>
          
          <CardFooter className="justify-center border-t p-4">
             <p className="text-xs text-slate-500">
               By continuing, you agree to MarketPlus Conditions of Use and Privacy Notice.
             </p>
          </CardFooter>
        </Tabs>
      </Card>
    </div>
  );
}
