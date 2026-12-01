interface Props {
  name: string
  lastName: string
  onChange: (name: string, lastName: string) => void
}

export default function StepName({ name, lastName, onChange }: Props) {
  return (
    <div className="max-w-lg mx-auto text-center">
      <h2 className="text-3xl font-display text-gold mb-2">Name Your Hero</h2>
      <p className="text-gray-400 font-body text-lg mb-10">Every legend begins with a name.</p>

      <div className="space-y-4 text-left">
        <div>
          <label className="block text-gray-400 font-body text-sm mb-1">First Name <span className="text-crimson-light">*</span></label>
          <input
            type="text"
            value={name}
            onChange={e => onChange(e.target.value, lastName)}
            placeholder="First name..."
            maxLength={50}
            className="w-full bg-dark-bg border border-dark-border rounded px-5 py-3 text-lg text-white font-body
                       placeholder-gray-600 focus:outline-none focus:border-gold transition-colors"
          />
        </div>
        <div>
          <label className="block text-gray-400 font-body text-sm mb-1">Last Name <span className="text-gray-600">(optional)</span></label>
          <input
            type="text"
            value={lastName}
            onChange={e => onChange(name, e.target.value)}
            placeholder="Last name..."
            maxLength={50}
            className="w-full bg-dark-bg border border-dark-border rounded px-5 py-3 text-lg text-white font-body
                       placeholder-gray-600 focus:outline-none focus:border-gold transition-colors"
          />
        </div>
      </div>

      {name && (
        <p className="mt-6 text-gold font-display text-xl tracking-widest">
          {name}{lastName ? ` ${lastName}` : ''}
        </p>
      )}
    </div>
  )
}
