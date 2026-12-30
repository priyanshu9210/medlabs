ALTER TABLE requests ADD COLUMN fulfilment TEXT NOT NULL DEFAULT 'collect' CHECK(fulfilment IN ('collect','delivery'));
ALTER TABLE requests ADD COLUMN outcome TEXT CHECK(outcome IN ('available','partial','unavailable','clarify'));
CREATE TABLE medicines(
 branch TEXT NOT NULL, sku TEXT NOT NULL, name TEXT NOT NULL, pack TEXT NOT NULL,
 ptr INTEGER CHECK(ptr>=0), ptc INTEGER CHECK(ptc>=0), list_price INTEGER CHECK(list_price>=0),
 currency TEXT NOT NULL DEFAULT 'INR' CHECK(currency='INR'), PRIMARY KEY(branch,sku)
) STRICT;
CREATE TABLE batches(branch TEXT,sku TEXT,lot TEXT, units INTEGER NOT NULL CHECK(units>=0),expiry TEXT NOT NULL,PRIMARY KEY(branch,sku,lot),FOREIGN KEY(branch,sku) REFERENCES medicines(branch,sku)) STRICT;
CREATE TABLE bulletins(branch TEXT PRIMARY KEY, phase TEXT NOT NULL CHECK(phase IN ('draft','validated','published')),draft TEXT NOT NULL, published TEXT,published_at TEXT,revision TEXT NOT NULL);
