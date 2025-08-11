
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ProductRecipe {
  id: string;
  product_id: string;
  recipe_id: string;
  quantity: number;
  created_at: string;
}

export const useProductRecipes = (productId?: string) => {
  const [productRecipes, setProductRecipes] = useState<ProductRecipe[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const loadProductRecipes = async (id: string) => {
    if (!id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('product_recipes')
        .select('*')
        .eq('product_id', id);

      if (error) throw error;
      setProductRecipes(data || []);
    } catch (error) {
      console.error('Error loading product recipes:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as receitas do produto",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveProductRecipes = async (productId: string, recipeData: { recipe_id: string; quantity: number }[]) => {
    try {
      // Remove existing relations
      await supabase
        .from('product_recipes')
        .delete()
        .eq('product_id', productId);

      // Insert new relations
      if (recipeData.length > 0) {
        const { error } = await supabase
          .from('product_recipes')
          .insert(
            recipeData.map(item => ({
              product_id: productId,
              recipe_id: item.recipe_id,
              quantity: item.quantity
            }))
          );

        if (error) throw error;
      }

      await loadProductRecipes(productId);
      return true;
    } catch (error) {
      console.error('Error saving product recipes:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as receitas do produto",
        variant: "destructive"
      });
      return false;
    }
  };

  useEffect(() => {
    if (productId) {
      loadProductRecipes(productId);
    }
  }, [productId]);

  return {
    productRecipes,
    loading,
    saveProductRecipes,
    loadProductRecipes
  };
};
