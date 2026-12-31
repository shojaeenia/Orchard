"use client";

const recipes = [
  {
    name: "MyWebAppContentSettings",
    title: "تعریف ساختار محتواها",
    description: "ایجاد Content Typeها، Content Partها، فیلدها، تنظیمات چندزبانه و ساختار صفحه‌های سایت. این Recipe داده آزمایشی ایجاد نمی‌کند.",
    version: "3.6.0",
    order: "مرحله اول",
    icon: "◫"
  },
  {
    name: "MyWebAppTestDataFa",
    title: "ایجاد محتوای تستی فارسی",
    description: "ایجاد محتوای نمونه فارسی، اخبار و رویدادها، محصولات و ارتباط بین محتواها به‌همراه منابع رابط کاربری چندزبانه.",
    version: "1.8.0",
    order: "مرحله دوم",
    icon: "▤"
  }
] as const;

export default function ContentRecipesPanel() {
  return (
    <section className="admin-panel" aria-labelledby="content-recipes-title">
      <div className="panel-heading">
        <div>
          <h3 id="content-recipes-title">Recipeهای آماده OrchardCore</h3>
          <p>دو Recipe رسمی پروژه برای راه‌اندازی ساختار محتوا و ایجاد داده‌های نمونه</p>
        </div>
        <a className="btn btn-quiet" href="/Admin/Recipes" target="_blank" rel="noopener noreferrer">
          فهرست Recipeها در Orchard ↗
        </a>
      </div>
      <div className="stat-grid">
        {recipes.map(recipe => (
          <article className="stat-card" key={recipe.name}>
            <div className="stat-top">
              <span aria-hidden="true">{recipe.icon}</span>
              <small>{recipe.order}</small>
            </div>
            <h4>{recipe.title}</h4>
            <p>{recipe.description}</p>
            <small className="cell-sub" dir="ltr">{recipe.name} · v{recipe.version}</small>
            <div className="form-actions">
              <a className="btn btn-primary" href="/Admin/Recipes" target="_blank" rel="noopener noreferrer">
                انتخاب و اجرای Recipe در Orchard
              </a>
            </div>
          </article>
        ))}
      </div>
      <div className="admin-alert" role="note">
        <strong>ترتیب اجرا و نکته ایمنی:</strong> ابتدا «تعریف ساختار محتواها» و پس از موفقیت آن «محتوای تستی فارسی» را اجرا کنید.
        Recipe محتوای تستی برای Seed اولیه است و اجرای مجدد آن روی Tenant دارای اطلاعات واقعی توصیه نمی‌شود؛
        ابتدا روی Tenant و پایگاه‌داده آزمایشیِ خالی بررسی شود.
      </div>
    </section>
  );
}
