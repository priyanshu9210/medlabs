INSERT INTO medicines(branch,sku,name,pack) SELECT b,s,n,p FROM
(SELECT 'chandigarh-22' b UNION ALL SELECT 'karnal-7') CROSS JOIN
(SELECT 'P01' s,'Paracetamol' n,'500 mg · 10 tablets' p UNION ALL SELECT 'O01','Oral rehydration salts','Powder · 1 sachet' UNION ALL SELECT 'S01','Sodium chloride','0.9% · 10 ml');
INSERT INTO batches SELECT branch,sku,'TEST',CASE WHEN sku='S01' OR (sku='P01' AND branch='karnal-7') THEN 0 ELSE 12 END,date('now','+1 year') FROM medicines;
