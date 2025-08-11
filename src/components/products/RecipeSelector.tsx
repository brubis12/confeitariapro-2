
import React, { useState } from 'react';
import { Plus, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Recipe } from '@/types/database';

interface RecipeItem {
  recipe_id: string;
  quantity: number;
}

interface RecipeSelectorProps {
  recipes: Recipe[];
  selectedRecipes: RecipeItem[];
  onRecipesChange: (recipes: RecipeItem[]) => void;
}

export const RecipeSelector: React.FC<RecipeSelectorProps> = ({
  recipes,
  selectedRecipes,
  onRecipesChange
}) => {
  const addRecipe = () => {
    onRecipesChange([...selectedRecipes, { recipe_id: '', quantity: 1 }]);
  };

  const removeRecipe = (index: number) => {
    const newRecipes = selectedRecipes.filter((_, i) => i !== index);
    onRecipesChange(newRecipes);
  };

  const updateRecipe = (index: number, field: keyof RecipeItem, value: string | number) => {
    const newRecipes = [...selectedRecipes];
    newRecipes[index] = { ...newRecipes[index], [field]: value };
    onRecipesChange(newRecipes);
  };

  const getAvailableRecipes = (currentIndex: number) => {
    const selectedRecipeIds = selectedRecipes
      .map((item, index) => index !== currentIndex ? item.recipe_id : null)
      .filter(Boolean);
    
    return recipes.filter(recipe => !selectedRecipeIds.includes(recipe.id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Package className="h-5 w-5 mr-2" />
          Receitas do Produto
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {selectedRecipes.map((item, index) => (
            <div key={index} className="flex items-end space-x-4 p-4 border rounded-lg">
              <div className="flex-1">
                <Label htmlFor={`recipe-${index}`}>Receita</Label>
                <Select
                  value={item.recipe_id}
                  onValueChange={(value) => updateRecipe(index, 'recipe_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma receita" />
                  </SelectTrigger>
                  <SelectContent>
                    {getAvailableRecipes(index).map(recipe => (
                      <SelectItem key={recipe.id} value={recipe.id}>
                        {recipe.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-32">
                <Label htmlFor={`quantity-${index}`}>Quantidade</Label>
                <Input
                  id={`quantity-${index}`}
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateRecipe(index, 'quantity', Number(e.target.value))}
                  min="0.01"
                  step="0.01"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeRecipe(index)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          {selectedRecipes.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Nenhuma receita selecionada</p>
              <p className="text-sm">Adicione receitas para compor este produto</p>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={addRecipe}
            className="w-full"
            disabled={recipes.length === 0 || selectedRecipes.length >= recipes.length}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Receita
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
