-- Marketplace RLS Policies
-- Listings: viewable by all, insert/update by owner
CREATE POLICY "Listings are viewable by everyone" 
ON public.listings FOR SELECT USING (true);

CREATE POLICY "Logged in users can create listings" 
ON public.listings FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Owners can update their listings" 
ON public.listings FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Owners can delete their listings" 
ON public.listings FOR DELETE USING (auth.uid() = seller_id);

-- Orders: viewable by buyer and seller
CREATE POLICY "Users can view their own orders as buyer" 
ON public.orders FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "Users can view their own orders as seller" 
ON public.orders FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.listings 
    WHERE public.listings.id = public.orders.listing_id 
    AND public.listings.seller_id = auth.uid()
  )
);

CREATE POLICY "Users can create orders" 
ON public.orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);
