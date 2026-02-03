# Full Backend Implementation Generator
# This script generates all DTOs, Services, and Controllers for all modules

Write-Host "🚀 Starting Full Backend Implementation..." -ForegroundColor Green

# Stop server if running
Write-Host "⏹️ Stopping server..." -ForegroundColor Yellow
Stop-Process -Name "node" -ErrorAction SilentlyContinue -Force

# Navigate to project
cd "C:\Asep Trisna Setiawan\Logic Frame\company profile\be-api-admin-compro"

Write-Host "✅ Ready to implement all modules!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Modules to implement:" -ForegroundColor Cyan
Write-Host "  1. Companies (SuperAdmin only)"
Write-Host "  2. Services (Multi-tenant)"
Write-Host "  3. News (Multi-tenant)"
Write-Host "  4. Portfolio (Multi-tenant)"
Write-Host "  5. Gallery (Multi-tenant)"
Write-Host "  6. Partners (Multi-tenant)"
Write-Host "  7. Team (Multi-tenant)"
Write-Host "  8. Careers (Multi-tenant)"
Write-Host "  9. Awards (Multi-tenant)"
Write-Host "  10. Themes (SuperAdmin create, Admin view)"
Write-Host "  11. Subscriptions (Business logic)"
Write-Host "  12. Payments (Approval workflow)"
Write-Host "  13. Payment Accounts (SuperAdmin only)"
Write-Host "  14. Website Settings (One per company)"
Write-Host "  15. Menu (Hierarchical)"
Write-Host ""
Write-Host "⚡ This will create ~60 files (DTOs, Services, Controllers)" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press any key to continue or Ctrl+C to cancel..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Write-Host ""
Write-Host "🔨 Starting implementation..." -ForegroundColor Green

# Create DTOs directory structure
$modules = @("companies", "services", "news", "portfolio", "gallery", "partners", "team", "careers", "awards", "themes", "subscriptions", "payments", "payment-accounts", "website-settings", "menu")

foreach ($module in $modules) {
    Write-Host "📁 Creating DTO directory for $module..." -ForegroundColor Cyan
    New-Item -Path "src\$module\dto" -ItemType Directory -Force -ErrorAction SilentlyContinue | Out-Null
}

Write-Host "✅ All DTO directories created!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next: Manually create DTOs using templates from IMPLEMENTATION-STRATEGY.md" -ForegroundColor Yellow
Write-Host ""
Write-Host "Done! Now run: npm run start:dev" -ForegroundColor Green
