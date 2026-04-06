import React from 'react';
import * as z from 'zod';
//import { Contact } from '../types/data.types';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

//zod schema below

const PhoneNumberSchema = z.object({
  label: z.string().describe("personal/work"),
  number: z.string().nonempty("enter your number"),
});

const EmailAddressSchema = z.object({
  label: z.string().describe("personal/work"),
  email: z.string().trim().pipe(z.email("Invalid email address")),
});

const AddressSchema = z.object({
  label: z.string().describe("home/work"),
  Address1: z.string().trim().nonempty("enter address line 1"),
  Address2: z.string().optional(),
  city: z.string().nonempty("please enter a city"),
  state: z.string().nonempty("please enter a state"),
  country: z.string().nonempty("please enter the country"),
  zip: z.string().nonempty("enter zip code"),
});

export const ContactSchema = z.object({
  fullName: z.string().trim().nonempty("enter your name"),
  age: z.number().refine(val => val !== undefined && val >= 0, {
    message: "Invalid age"
  }),
  gender: z.enum(["male", "female"]),
  phoneNumbers: z.array(PhoneNumberSchema),
  emailAddresses: z.array(EmailAddressSchema),
  address: z.array(AddressSchema),
  notes: z.string().optional(),
});

type ContactFormType = z.infer<typeof ContactSchema>;

const ContactForm: React.FC = () => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ContactFormType>({
    resolver: zodResolver(ContactSchema),
    defaultValues: {
      phoneNumbers: [{ label: "", number: "" }],
      emailAddresses: [{ label: "", email: "" }],
      address: [{
        label: "",
        Address1: "",
        Address2: "",
        city: "",
        state: "",
        country: "",
        zip: "",
      }]
    }
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "phoneNumbers"
  });

  const { fields: emailFields, append: emailAppend, remove: emailRemove } = useFieldArray({
    control,
    name: "emailAddresses"
  });

  const { fields: addressFields, append: addressAppend, remove: addressRemove } = useFieldArray({
    control,
    name: "address"
  })

  const onSubmit = async (data: ContactFormType) => {
    try {
      const res = await fetch('http://localhost:5001/contacts', {
        method: 'POST',
        "headers": {
          'content-type': "application/json"
        },
        body: JSON.stringify(data)
      })
      const result = await res.json();
      console.log("Saved:", result);
      alert("Form saved");

      reset();
    }
    catch (error) {
      console.log(error);
      alert("error saving");
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* name*/}
      <label>Name</label>
      <input type='string' placeholder='enter your name' {...register("fullName")} />
      <p style={{ color: "red" }}>{errors.fullName?.message}</p>

      {/* age*/}
      <label>enter your age</label>
      <input type='number' placeholder='enter your age' {...register("age", { valueAsNumber: true })} />
      <p style={{ color: "red" }}>{errors.age?.message}</p>

      {/* gender*/}
      <label>enter your gender</label>
      <select {...register("gender")}>
        <option value="">Select a gender</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>
      <p style={{ color: "red" }}>{errors.gender?.message}</p>

      {/* phonenumbers */}
      {fields.map((field, index) => (
        <div key={field.id}>
          <input
            placeholder='enter your designated number work/personal'
            {...register(`phoneNumbers.${index}.label`)}
          />
          <input
            placeholder='enter your number'
            {...register(`phoneNumbers.${index}.number`)}
          />
          <p style={{ color: "red" }}>{errors.phoneNumbers?.[index]?.number?.message}</p>
          <button type='button' onClick={() => remove(index)} disabled={fields.length === 1}>Remove Number</button>
          <button
            type="button"
            onClick={() => append({ label: "", number: "" })}
          >
            Add Number
          </button>
        </div>
      ))}

      {/*email addresses*/}
      {emailFields.map((field, index) => (
        <div key={field.id}>
          <input
            placeholder='enter your designated email work/personal'
            {...register(`emailAddresses.${index}.label`)}
          />
          <input
            placeholder='enter your email'
            {...register(`emailAddresses.${index}.email`)}
          />
          <p style={{ color: "red" }}>{errors.emailAddresses?.[index]?.email?.message}</p>
          <button type='button' onClick={() => emailRemove(index)} disabled={emailFields.length === 1}>Remove Mail</button>
          <button
            type="button"
            onClick={() => emailAppend({ label: "", email: "" })}

          >
            Add Mail
          </button>
        </div>
      ))}

      {/* address */}
      {addressFields.map((field, index) => (
        <div key={field.id}>
          <input
            placeholder="home/work"
            {...register(`address.${index}.label`)}
          />
          <p style={{ color: "red" }}>{errors.address?.[index]?.label?.message}</p>
          <input
            placeholder="Address Line 1"
            {...register(`address.${index}.Address1`)}
          />
          <p style={{ color: "red" }}>{errors.address?.[index]?.Address1?.message}</p>
          <input
            placeholder="Address Line 2 (optional)"
            {...register(`address.${index}.Address2`)}
          />
          <input
            placeholder="City"
            {...register(`address.${index}.city`)}
          />
          <p style={{ color: "red" }}>{errors.address?.[index]?.city?.message}</p>
          <input
            placeholder="State"
            {...register(`address.${index}.state`)}
          />
          <p style={{ color: "red" }}>{errors.address?.[index]?.state?.message}</p>
          <input
            placeholder="Country"
            {...register(`address.${index}.country`)}
          />
          <p style={{ color: "red" }}>{errors.address?.[index]?.country?.message}</p>
          <input
            placeholder="Zip Code"
            {...register(`address.${index}.zip`)}
          />
          <p style={{ color: "red" }}>{errors.address?.[index]?.zip?.message}</p>
          <button type='button' onClick={() => addressRemove(index)} disabled={addressFields.length === 1}>Remove adress</button>
          <button type='button' onClick={() => addressAppend({
            label: "",
            Address1: "",
            Address2: "",
            city: "",
            state: "",
            country: "",
            zip: ""
          })}>Add address</button>
        </div>

      ))}

      <textarea placeholder="Notes" {...register("notes")} />

      <button type='submit'>Submit</button>
    </form>
  );
};

export default ContactForm;