
-- Criar tabela para relacionar produtos com múltiplas receitas
CREATE TABLE public.product_recipes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL,
  recipe_id UUID NOT NULL,
  quantity NUMERIC NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(product_id, recipe_id)
);

-- Adicionar RLS para que usuários só vejam suas próprias relações produto-receita
ALTER TABLE public.product_recipes ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários vejam suas próprias relações produto-receita
CREATE POLICY "Users can view their own product recipes" 
  ON public.product_recipes 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_recipes.product_id 
      AND products.user_id = auth.uid()
    )
  );

-- Política para permitir que usuários criem suas próprias relações produto-receita
CREATE POLICY "Users can create their own product recipes" 
  ON public.product_recipes 
  FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_recipes.product_id 
      AND products.user_id = auth.uid()
    )
  );

-- Política para permitir que usuários atualizem suas próprias relações produto-receita
CREATE POLICY "Users can update their own product recipes" 
  ON public.product_recipes 
  FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_recipes.product_id 
      AND products.user_id = auth.uid()
    )
  );

-- Política para permitir que usuários excluam suas próprias relações produto-receita
CREATE POLICY "Users can delete their own product recipes" 
  ON public.product_recipes 
  FOR DELETE 
  USING (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_recipes.product_id 
      AND products.user_id = auth.uid()
    )
  );
