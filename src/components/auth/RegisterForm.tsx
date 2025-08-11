
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Mail, Lock, User, Chrome, Phone } from 'lucide-react';
import { toast } from 'sonner';

export const RegisterForm: React.FC = () => {
  const { signUp, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePhone = (phone: string) => {
    // Remove all non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Must be exactly 11 digits (Brazilian format: 11999999999)
    if (cleanPhone.length !== 11) {
      return false;
    }
    
    // Must start with valid area code (11-99)
    const areaCode = cleanPhone.substring(0, 2);
    const areaCodeNum = parseInt(areaCode);
    if (areaCodeNum < 11 || areaCodeNum > 99) {
      return false;
    }
    
    // Mobile numbers must have 9 as the first digit after area code
    const firstDigit = cleanPhone.charAt(2);
    if (firstDigit !== '9') {
      return false;
    }
    
    return true;
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    // Password must be at least 8 characters and contain at least one number or special character
    if (password.length < 8) {
      return { valid: false, message: 'Senha deve ter pelo menos 8 caracteres' };
    }
    
    const hasNumberOrSpecial = /[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
    if (!hasNumberOrSpecial) {
      return { valid: false, message: 'Senha deve conter pelo menos um número ou caractere especial' };
    }
    
    return { valid: true, message: '' };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação do nome completo
    if (!fullName.trim()) {
      toast.error('Nome completo é obrigatório');
      return;
    }

    if (fullName.trim().length < 3) {
      toast.error('Nome completo deve ter pelo menos 3 caracteres');
      return;
    }

    // Validação do telefone
    if (!phone.trim()) {
      toast.error('Número de telefone é obrigatório');
      return;
    }

    if (!validatePhone(phone)) {
      toast.error('Telefone deve ter 11 dígitos no formato (XX) 9XXXX-XXXX. Exemplo: (11) 99999-9999');
      return;
    }

    // Validação do email
    if (!email.trim()) {
      toast.error('Email é obrigatório');
      return;
    }

    if (!validateEmail(email)) {
      toast.error('Email deve ter um formato válido (exemplo@dominio.com)');
      return;
    }

    // Validação da senha
    if (!password.trim()) {
      toast.error('Senha é obrigatória');
      return;
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      toast.error(passwordValidation.message);
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, fullName, phone);
      toast.success('Conta criada com sucesso! Verifique seu email para confirmar a conta.');
    } catch (error: any) {
      console.error('Erro no cadastro:', error);
      
      // Tratamento específico de erros com mensagens mais claras
      const errorMessage = error.message?.toLowerCase() || '';
      
      if (errorMessage.includes('user already registered') || errorMessage.includes('already registered')) {
        toast.error('Este email já está cadastrado. Tente fazer login ou use outro email.');
      } else if (errorMessage.includes('telefone já está cadastrado') || errorMessage.includes('phone')) {
        toast.error('Este telefone já está cadastrado no sistema. Use outro número.');
      } else if (errorMessage.includes('email rate limit exceeded')) {
        toast.error('Muitas tentativas de cadastro. Aguarde alguns minutos e tente novamente.');
      } else if (errorMessage.includes('invalid email') || errorMessage.includes('email')) {
        toast.error('Email inválido. Verifique o formato do email.');
      } else if (errorMessage.includes('password') || errorMessage.includes('senha')) {
        toast.error('Senha muito fraca. Use pelo menos 8 caracteres com números ou símbolos.');
      } else if (errorMessage.includes('weak password')) {
        toast.error('Senha muito fraca. Escolha uma senha mais forte.');
      } else if (errorMessage.includes('signup is disabled')) {
        toast.error('Cadastro temporariamente desabilitado. Tente novamente mais tarde.');
      } else {
        toast.error('Erro ao criar conta. Verifique os dados e tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!phone.trim()) {
      toast.error('Número de telefone é obrigatório para cadastro com Google');
      return;
    }

    if (!validatePhone(phone)) {
      toast.error('Telefone deve ter 11 dígitos no formato (XX) 9XXXX-XXXX. Exemplo: (11) 99999-9999');
      return;
    }

    setLoading(true);
    try {
      await signInWithGoogle(phone);
      toast.success('Redirecionando para o Google...');
    } catch (error: any) {
      console.error('Erro no login com Google:', error);
      
      const errorMessage = error.message?.toLowerCase() || '';
      
      if (errorMessage.includes('telefone já está cadastrado') || errorMessage.includes('phone')) {
        toast.error('Este telefone já está cadastrado no sistema. Use outro número.');
      } else {
        toast.error('Erro ao fazer login com Google. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (value: string) => {
    // Remove all non-digit characters
    const cleanValue = value.replace(/\D/g, '');
    
    // Limit to 11 digits
    const limitedValue = cleanValue.slice(0, 11);
    
    // Apply mask based on length
    if (limitedValue.length <= 2) {
      return limitedValue;
    } else if (limitedValue.length <= 6) {
      return `(${limitedValue.slice(0, 2)}) ${limitedValue.slice(2)}`;
    } else if (limitedValue.length <= 10) {
      return `(${limitedValue.slice(0, 2)}) ${limitedValue.slice(2, 6)}-${limitedValue.slice(6)}`;
    } else {
      return `(${limitedValue.slice(0, 2)}) ${limitedValue.slice(2, 7)}-${limitedValue.slice(7, 11)}`;
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setPhone(formatted);
  };

  // Real-time validation feedback
  const phoneError = phone && !validatePhone(phone) ? 'Formato inválido. Use (XX) 9XXXX-XXXX' : '';
  const emailError = email && !validateEmail(email) ? 'Email inválido' : '';
  const passwordValidation = password ? validatePassword(password) : { valid: true, message: '' };
  const passwordError = !passwordValidation.valid ? passwordValidation.message : '';

  return (
    <Card className="w-full max-w-md bg-background border-0 shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center text-foreground">
          Criar conta
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground">
          Comece sua jornada com o sistema de gestão
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="text-foreground">Nome completo *</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                id="fullName" 
                type="text" 
                placeholder="Seu nome completo" 
                value={fullName} 
                onChange={e => setFullName(e.target.value)} 
                className="pl-10 bg-background border-input text-foreground" 
                required 
                disabled={loading}
              />
            </div>
            {fullName && fullName.trim().length < 3 && (
              <p className="text-xs text-destructive">Nome deve ter pelo menos 3 caracteres</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-foreground">Telefone celular *</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                id="phone" 
                type="tel" 
                placeholder="(11) 99999-9999" 
                value={phone} 
                onChange={handlePhoneChange} 
                className={`pl-10 bg-background border-input text-foreground ${phoneError ? 'border-destructive' : ''}`}
                required 
                disabled={loading}
                maxLength={15}
              />
            </div>
            {phoneError && (
              <p className="text-xs text-destructive">{phoneError}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Use apenas números de celular (11 dígitos)
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="text-foreground">Email *</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                id="email" 
                type="email" 
                placeholder="seu@email.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className={`pl-10 bg-background border-input text-foreground ${emailError ? 'border-destructive' : ''}`}
                required 
                disabled={loading}
              />
            </div>
            {emailError && (
              <p className="text-xs text-destructive">{emailError}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="text-foreground">Senha *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                id="password" 
                type="password" 
                placeholder="Mínimo 8 caracteres" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className={`pl-10 bg-background border-input text-foreground ${passwordError ? 'border-destructive' : ''}`}
                required 
                minLength={8} 
                disabled={loading}
              />
            </div>
            {passwordError && (
              <p className="text-xs text-destructive">{passwordError}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Use pelo menos 8 caracteres com números ou símbolos
            </p>
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90" 
            disabled={loading}
          >
            {loading ? 'Criando conta...' : 'Criar conta'}
          </Button>
        </form>
        
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              ou continue com
            </span>
          </div>
        </div>
        
        <Button 
          variant="outline" 
          className="w-full border-border hover:bg-accent" 
          onClick={handleGoogleSignIn} 
          disabled={loading}
        >
          <Chrome className="mr-2 h-4 w-4" />
          {loading ? 'Processando...' : 'Google'}
        </Button>
      </CardContent>
    </Card>
  );
};
