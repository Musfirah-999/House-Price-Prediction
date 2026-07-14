const defaultForm = {
  area: 7420,
  bedrooms: 4,
  bathrooms: 2,
  stories: 3,
  parking: 2,
  mainroad: "yes",
  guestroom: "no",
  basement: "no",
  hotwaterheating: "no",
  airconditioning: "yes",
  prefarea: "yes",
  furnishingstatus: "furnished",
};

function Field({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-300">{label}</span>
      {children}
    </label>
  );
}

export default function PredictTab({ onSubmit, loading, result, error }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    onSubmit({
      ...payload,
      area: Number(payload.area),
      bedrooms: Number(payload.bedrooms),
      bathrooms: Number(payload.bathrooms),
      stories: Number(payload.stories),
      parking: Number(payload.parking),
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="glass-card">
        <h2 className="text-xl font-bold text-white">Property Details</h2>
        <p className="mt-1 text-sm text-slate-400">
          Enter property features to get an instant price estimate.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area (sq ft)">
              <input
                className="input-field"
                type="number"
                name="area"
                defaultValue={defaultForm.area}
                min="500"
                max="20000"
                required
              />
            </Field>
            <Field label="Bedrooms">
              <input
                className="input-field"
                type="number"
                name="bedrooms"
                defaultValue={defaultForm.bedrooms}
                min="1"
                max="6"
                required
              />
            </Field>
            <Field label="Bathrooms">
              <input
                className="input-field"
                type="number"
                name="bathrooms"
                defaultValue={defaultForm.bathrooms}
                min="1"
                max="4"
                required
              />
            </Field>
            <Field label="Stories">
              <input
                className="input-field"
                type="number"
                name="stories"
                defaultValue={defaultForm.stories}
                min="1"
                max="4"
                required
              />
            </Field>
            <Field label="Parking Spaces">
              <input
                className="input-field"
                type="number"
                name="parking"
                defaultValue={defaultForm.parking}
                min="0"
                max="3"
                required
              />
            </Field>
            <Field label="Furnishing Status">
              <select
                className="input-field"
                name="furnishingstatus"
                defaultValue={defaultForm.furnishingstatus}
              >
                <option value="furnished">Furnished</option>
                <option value="semi-furnished">Semi-furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["mainroad", "Main Road Access"],
              ["guestroom", "Guest Room"],
              ["basement", "Basement"],
              ["hotwaterheating", "Hot Water Heating"],
              ["airconditioning", "Air Conditioning"],
              ["prefarea", "Preferred Area"],
            ].map(([name, label]) => (
              <Field key={name} label={label}>
                <select
                  className="input-field"
                  name={name}
                  defaultValue={defaultForm[name]}
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </Field>
            ))}
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Predicting..." : "Predict Price"}
          </button>
        </form>
      </section>

      <section className="glass-card">
        <h2 className="text-xl font-bold text-white">Estimated Price</h2>
        <p className="mt-1 text-sm text-slate-400">
          Predictions from your custom model and scikit-learn.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {!result && !error && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-indigo-500/10 p-8 text-center">
            <p className="text-sm uppercase tracking-wider text-slate-400">
              Awaiting Input
            </p>
            <p className="mt-3 text-lg text-slate-200">
              Fill in the form and click Predict to see the estimated price.
            </p>
          </div>
        )}

        {result && (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/25 to-violet-500/15 p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Custom Model
              </p>
              <p className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                {result.customFormatted}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 p-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Scikit-learn Model
              </p>
              <p className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                {result.sklearnFormatted}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">
              Both models agree within{" "}
              <span className="font-semibold text-white">
                {result.differenceFormatted}
              </span>
              .
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
